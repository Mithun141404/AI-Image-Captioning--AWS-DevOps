// Jenkins CI/CD Pipeline for AI Captioning Application
pipeline {
    agent any
    
    environment {
        AWS_REGION = 'ap-south-1'
        AWS_ACCOUNT_ID = credentials('aws-account-id')
        ECR_BACKEND = "${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/ai-captioning-backend"
        ECR_FRONTEND = "${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/ai-captioning-frontend"
        ECR_ML_SERVICE = "${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/ai-captioning-ml-service"
        EKS_CLUSTER_NAME = 'ai-captioning-eks'
        K8S_NAMESPACE = 'ai-captioning'
        DOCKER_BUILD_TAG = "${env.BUILD_NUMBER}"
        GIT_COMMIT_SHORT = sh(script: "git rev-parse --short HEAD", returnStdout: true).trim()
    }
    
    options {
        buildDiscarder(logRotator(numToKeepStr: '10'))
        timestamps()
        timeout(time: 1, unit: 'HOURS')
    }
    
    stages {
        stage('Checkout') {
            steps {
                checkout scm
                script {
                    env.GIT_COMMIT_MSG = sh(script: 'git log -1 --pretty=%B', returnStdout: true).trim()
                }
            }
        }
        
        stage('Setup Environment') {
            steps {
                script {
                    echo "Setting up build environment..."
                    sh '''
                        echo "Build Number: ${BUILD_NUMBER}"
                        echo "Git Commit: ${GIT_COMMIT_SHORT}"
                        echo "AWS Region: ${AWS_REGION}"
                    '''
                }
            }
        }
        
        stage('Build Docker Images') {
            parallel {
                stage('Build Backend') {
                    steps {
                        script {
                            echo "Building Backend Docker Image..."
                            dir('backend') {
                                sh """
                                    docker build -t ${ECR_BACKEND}:${DOCKER_BUILD_TAG} .
                                    docker tag ${ECR_BACKEND}:${DOCKER_BUILD_TAG} ${ECR_BACKEND}:latest
                                """
                            }
                        }
                    }
                }
                
                stage('Build Frontend') {
                    steps {
                        script {
                            echo "Building Frontend Docker Image..."
                            dir('frontend') {
                                sh """
                                    docker build -t ${ECR_FRONTEND}:${DOCKER_BUILD_TAG} .
                                    docker tag ${ECR_FRONTEND}:${DOCKER_BUILD_TAG} ${ECR_FRONTEND}:latest
                                """
                            }
                        }
                    }
                }
                
                stage('Build ML Service') {
                    steps {
                        script {
                            echo "Building ML Service Docker Image..."
                            dir('ml_service') {
                                sh """
                                    docker build -t ${ECR_ML_SERVICE}:${DOCKER_BUILD_TAG} .
                                    docker tag ${ECR_ML_SERVICE}:${DOCKER_BUILD_TAG} ${ECR_ML_SERVICE}:latest
                                """
                            }
                        }
                    }
                }
            }
        }
        
        stage('Security Scan') {
            parallel {
                stage('Scan Backend') {
                    steps {
                        script {
                            echo "Scanning Backend image for vulnerabilities..."
                            sh """
                                docker scan ${ECR_BACKEND}:${DOCKER_BUILD_TAG} || true
                            """
                        }
                    }
                }
                
                stage('Scan Frontend') {
                    steps {
                        script {
                            echo "Scanning Frontend image for vulnerabilities..."
                            sh """
                                docker scan ${ECR_FRONTEND}:${DOCKER_BUILD_TAG} || true
                            """
                        }
                    }
                }
                
                stage('Scan ML Service') {
                    steps {
                        script {
                            echo "Scanning ML Service image for vulnerabilities..."
                            sh """
                                docker scan ${ECR_ML_SERVICE}:${DOCKER_BUILD_TAG} || true
                            """
                        }
                    }
                }
            }
        }
        
        stage('Push to ECR') {
            steps {
                script {
                    echo "Logging into AWS ECR..."
                    sh """
                        aws ecr get-login-password --region ${AWS_REGION} | docker login --username AWS --password-stdin ${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com
                    """
                    
                    echo "Pushing images to ECR..."
                    sh """
                        docker push ${ECR_BACKEND}:${DOCKER_BUILD_TAG}
                        docker push ${ECR_BACKEND}:latest
                        
                        docker push ${ECR_FRONTEND}:${DOCKER_BUILD_TAG}
                        docker push ${ECR_FRONTEND}:latest
                        
                        docker push ${ECR_ML_SERVICE}:${DOCKER_BUILD_TAG}
                        docker push ${ECR_ML_SERVICE}:latest
                    """
                }
            }
        }
        
        stage('Update Kubernetes Manifests') {
            steps {
                script {
                    echo "Updating Kubernetes manifests with new image tags..."
                    dir('infra/k8s') {
                        sh """
                            sed -i 's|<BACKEND_IMAGE>|${ECR_BACKEND}:${DOCKER_BUILD_TAG}|g' backend.yaml
                            sed -i 's|<FRONTEND_IMAGE>|${ECR_FRONTEND}:${DOCKER_BUILD_TAG}|g' frontend.yaml
                            sed -i 's|<ML_SERVICE_IMAGE>|${ECR_ML_SERVICE}:${DOCKER_BUILD_TAG}|g' ml_service.yaml
                        """
                    }
                }
            }
        }
        
        stage('Deploy to Kubernetes') {
            steps {
                script {
                    echo "Configuring kubectl..."
                    sh """
                        aws eks update-kubeconfig --region ${AWS_REGION} --name ${EKS_CLUSTER_NAME}
                    """
                    
                    echo "Deploying to Kubernetes..."
                    dir('infra/k8s') {
                        sh """
                            kubectl apply -f backend.yaml
                            kubectl apply -f frontend.yaml
                            kubectl apply -f ml_service.yaml
                            kubectl apply -f ingress.yaml
                            kubectl apply -f monitoring.yaml
                        """
                    }
                    
                    echo "Waiting for rollout to complete..."
                    sh """
                        kubectl rollout status deployment/backend -n ${K8S_NAMESPACE} --timeout=5m
                        kubectl rollout status deployment/frontend -n ${K8S_NAMESPACE} --timeout=5m
                        kubectl rollout status deployment/ml-service -n ${K8S_NAMESPACE} --timeout=10m
                    """
                }
            }
        }
        
        stage('Run Ansible Configuration') {
            steps {
                script {
                    echo "Running Ansible playbooks for post-deployment configuration..."
                    dir('ansible') {
                        sh """
                            ansible-playbook -i inventory/production playbooks/post-deploy.yml
                        """
                    }
                }
            }
        }
        
        stage('Verify Deployment') {
            steps {
                script {
                    echo "Verifying deployment health..."
                    sh """
                        kubectl get pods -n ${K8S_NAMESPACE}
                        kubectl get services -n ${K8S_NAMESPACE}
                        kubectl get ingress -n ${K8S_NAMESPACE}
                        
                        # Check if all pods are running
                        kubectl wait --for=condition=ready pod -l app=backend -n ${K8S_NAMESPACE} --timeout=300s
                        kubectl wait --for=condition=ready pod -l app=frontend -n ${K8S_NAMESPACE} --timeout=300s
                        kubectl wait --for=condition=ready pod -l app=ml-service -n ${K8S_NAMESPACE} --timeout=300s
                    """
                }
            }
        }
        
        stage('Smoke Tests') {
            steps {
                script {
                    echo "Running smoke tests..."
                    sh """
                        # Get the load balancer URL
                        FRONTEND_URL=\$(kubectl get svc frontend -n ${K8S_NAMESPACE} -o jsonpath='{.status.loadBalancer.ingress[0].hostname}')
                        
                        # Wait for load balancer to be ready
                        sleep 30
                        
                        # Test frontend
                        curl -f http://\${FRONTEND_URL} || echo "Frontend smoke test failed"
                        
                        # Test backend health endpoint
                        kubectl exec -n ${K8S_NAMESPACE} \$(kubectl get pod -n ${K8S_NAMESPACE} -l app=backend -o jsonpath='{.items[0].metadata.name}') -- curl -f http://localhost:8000/health
                        
                        # Test ML service health endpoint
                        kubectl exec -n ${K8S_NAMESPACE} \$(kubectl get pod -n ${K8S_NAMESPACE} -l app=ml-service -o jsonpath='{.items[0].metadata.name}') -- curl -f http://localhost:8000/health
                    """
                }
            }
        }
    }
    
    post {
        success {
            echo "Pipeline completed successfully!"
            script {
                // Send notification (Slack, Email, etc.)
                sh """
                    echo "Deployment successful for build ${BUILD_NUMBER}"
                    echo "Backend: ${ECR_BACKEND}:${DOCKER_BUILD_TAG}"
                    echo "Frontend: ${ECR_FRONTEND}:${DOCKER_BUILD_TAG}"
                    echo "ML Service: ${ECR_ML_SERVICE}:${DOCKER_BUILD_TAG}"
                """
            }
        }
        
        failure {
            echo "Pipeline failed!"
            script {
                // Send failure notification
                sh """
                    echo "Deployment failed for build ${BUILD_NUMBER}"
                    kubectl get events -n ${K8S_NAMESPACE} --sort-by='.lastTimestamp' || true
                """
            }
        }
        
        always {
            echo "Cleaning up..."
            sh """
                docker system prune -f
            """
        }
    }
}
