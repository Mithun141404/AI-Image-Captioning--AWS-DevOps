# Terraform Outputs

# VPC Outputs
output "vpc_id" {
  description = "VPC ID"
  value       = aws_vpc.main.id
}

output "public_subnets" {
  description = "Public subnet IDs"
  value       = aws_subnet.public[*].id
}

output "private_subnets" {
  description = "Private subnet IDs"
  value       = aws_subnet.private[*].id
}

# EKS Outputs
output "eks_cluster_id" {
  description = "EKS cluster ID"
  value       = aws_eks_cluster.main.id
}

output "eks_cluster_endpoint" {
  description = "EKS cluster endpoint"
  value       = aws_eks_cluster.main.endpoint
}

output "eks_cluster_name" {
  description = "EKS cluster name"
  value       = aws_eks_cluster.main.name
}

output "eks_cluster_certificate_authority" {
  description = "EKS cluster certificate authority data"
  value       = aws_eks_cluster.main.certificate_authority[0].data
  sensitive   = true
}

output "eks_node_group_id" {
  description = "EKS node group ID"
  value       = aws_eks_node_group.main.id
}

# EC2 Outputs
output "jenkins_public_ip" {
  description = "Jenkins server public IP"
  value       = aws_instance.jenkins.public_ip
}

output "jenkins_url" {
  description = "Jenkins server URL"
  value       = "http://${aws_instance.jenkins.public_ip}:8080"
}

output "monitoring_public_ip" {
  description = "Monitoring server public IP"
  value       = aws_instance.monitoring.public_ip
}

output "grafana_url" {
  description = "Grafana dashboard URL"
  value       = "http://${aws_instance.monitoring.public_ip}:3000"
}

output "prometheus_url" {
  description = "Prometheus URL"
  value       = "http://${aws_instance.monitoring.public_ip}:9090"
}

# S3 and DynamoDB Outputs
output "s3_bucket_name" {
  description = "S3 bucket name (existing resource)"
  value       = var.s3_bucket_name
}

output "s3_bucket_arn" {
  description = "S3 bucket ARN (existing resource)"
  value       = "arn:aws:s3:::${var.s3_bucket_name}"
}

output "dynamodb_table_name" {
  description = "DynamoDB table name (existing resource)"
  value       = var.dynamodb_table_name
}

output "dynamodb_table_arn" {
  description = "DynamoDB table ARN (existing resource)"
  value       = "arn:aws:dynamodb:${var.aws_region}:653447837755:table/${var.dynamodb_table_name}"
}

# ECR Outputs
output "ecr_backend_repository_url" {
  description = "ECR repository URL for backend"
  value       = aws_ecr_repository.backend.repository_url
}

output "ecr_frontend_repository_url" {
  description = "ECR repository URL for frontend"
  value       = aws_ecr_repository.frontend.repository_url
}

output "ecr_ml_service_repository_url" {
  description = "ECR repository URL for ML service"
  value       = aws_ecr_repository.ml_service.repository_url
}

# Configuration output for kubectl
output "configure_kubectl" {
  description = "Command to configure kubectl"
  value       = "aws eks update-kubeconfig --region ${var.aws_region} --name ${aws_eks_cluster.main.name}"
}
