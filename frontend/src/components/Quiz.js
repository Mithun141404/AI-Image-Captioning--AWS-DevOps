import React, { useState, useEffect } from 'react';
import { getQuiz } from '../api';

function Quiz({ caption }) {
  const [questions, setQuestions] = useState([]);
  const [selected, setSelected] = useState({});
  const [score, setScore] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);

  useEffect(() => {
    if (!caption) {
      setQuestions([]);
      setSelected({});
      setScore(null);
      setError("");
      setShowResults(false);
      setCurrentQuestion(0);
      return;
    }
    setLoading(true);
    setError("");
    getQuiz(caption)
      .then(data => {
        setQuestions(data.questions || []);
        setSelected({});
        setScore(null);
        setShowResults(false);
        setCurrentQuestion(0);
      })
      .catch(() => setError('🎯 Quiz temporarily unavailable, but you can still explore more images!'))
      .finally(() => setLoading(false));
  }, [caption]);

  const handleSelect = (qIdx, option) => {
    setSelected({ ...selected, [qIdx]: option });
  };

  const handleSubmit = () => {
    let correct = 0;
    questions.forEach((q, i) => {
      if (selected[i] === q.answer) correct++;
    });
    setScore(correct);
    setShowResults(true);
  };

  const getScoreEmoji = () => {
    if (!score) return '';
    const percentage = (score / questions.length) * 100;
    if (percentage === 100) return '🌟';
    if (percentage >= 80) return '🎉';
    if (percentage >= 60) return '👍';
    if (percentage >= 40) return '😊';
    return '💪';
  };

  const getScoreMessage = () => {
    if (!score) return '';
    const percentage = (score / questions.length) * 100;
    if (percentage === 100) return 'Perfect! You\'re amazing! 🌟';
    if (percentage >= 80) return 'Excellent work! 🎉';
    if (percentage >= 60) return 'Great job! 👏';
    if (percentage >= 40) return 'Good try! Keep learning! 📚';
    return 'Nice effort! Practice makes perfect! 💪';
  };

  if (!caption) return null;

  return (
    <div style={{
      background: 'linear-gradient(135deg, #FFE066, #FF6B35, #F7931E)',
      padding: '25px',
      borderRadius: '20px',
      marginTop: '20px',
      border: '3px solid white',
      boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      <style>{`
        @keyframes bounce {
          0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-10px); }
          60% { transform: translateY(-5px); }
        }
        @keyframes wiggle {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(-3deg); }
          75% { transform: rotate(3deg); }
        }
        @keyframes celebrate {
          0%, 100% { transform: scale(1) rotate(0deg); }
          25% { transform: scale(1.1) rotate(-5deg); }
          75% { transform: scale(1.1) rotate(5deg); }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        .hover-bounce:hover {
          animation: bounce 0.6s ease;
        }
        .correct-answer {
          background: linear-gradient(45deg, #4CAF50, #8BC34A) !important;
          color: white !important;
          transform: scale(1.02);
          box-shadow: 0 5px 15px rgba(76, 175, 80, 0.4);
        }
        .wrong-answer {
          background: linear-gradient(45deg, #FF5722, #FF8A80) !important;
          color: white !important;
          opacity: 0.7;
        }
        .selected-answer {
          background: linear-gradient(45deg, #2196F3, #64B5F6) !important;
          color: white !important;
          transform: scale(1.02);
        }
      `}</style>

      {/* Header */}
      <div style={{
        textAlign: 'center',
        marginBottom: '25px'
      }}>
        <h2 style={{
          color: 'white',
          fontSize: '2.2em',
          marginBottom: '10px',
          textShadow: '3px 3px 6px rgba(0,0,0,0.3)',
          fontFamily: 'Comic Sans MS, cursive',
          animation: 'wiggle 3s ease-in-out infinite'
        }}>
          🧠 Brain Challenge Quiz! 🎯
        </h2>
        <div style={{
          background: 'rgba(255, 255, 255, 0.2)',
          borderRadius: '15px',
          padding: '10px',
          display: 'inline-block'
        }}>
          <span style={{
            color: 'white',
            fontSize: '1.1em',
            fontWeight: 'bold',
            textShadow: '1px 1px 2px rgba(0,0,0,0.3)'
          }}>
            Test what you learned about this image! 🤔
          </span>
        </div>
      </div>

      {loading && (
        <div style={{
          textAlign: 'center',
          padding: '40px',
          color: 'white'
        }}>
          <div style={{
            fontSize: '3em',
            marginBottom: '15px',
            animation: 'pulse 1.5s infinite'
          }}>🧩</div>
          <div style={{
            fontSize: '1.3em',
            fontWeight: 'bold',
            textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
          }}>
            Creating fun questions for you...
          </div>
        </div>
      )}

      {error && (
        <div style={{
          textAlign: 'center',
          padding: '30px',
          background: 'rgba(255, 255, 255, 0.9)',
          borderRadius: '15px',
          color: '#666'
        }}>
          <div style={{ fontSize: '2.5em', marginBottom: '10px' }}>🎮</div>
          <div style={{ fontSize: '1.1em', fontWeight: 'bold' }}>{error}</div>
        </div>
      )}

      {!loading && !error && questions.length > 0 && !showResults && (
        <div>
          {/* Progress indicator */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.3)',
            borderRadius: '15px',
            padding: '15px',
            marginBottom: '25px',
            textAlign: 'center'
          }}>
            <div style={{
              color: 'white',
              fontSize: '1.1em',
              fontWeight: 'bold',
              marginBottom: '10px',
              textShadow: '1px 1px 2px rgba(0,0,0,0.3)'
            }}>
              🎲 Question Progress: {Object.keys(selected).length} / {questions.length}
            </div>
            <div style={{
              background: 'rgba(255, 255, 255, 0.3)',
              borderRadius: '10px',
              height: '8px',
              overflow: 'hidden'
            }}>
              <div style={{
                background: 'linear-gradient(45deg, #4CAF50, #8BC34A)',
                height: '100%',
                width: `${(Object.keys(selected).length / questions.length) * 100}%`,
                transition: 'width 0.3s ease',
                borderRadius: '10px'
              }}></div>
            </div>
          </div>

          {/* Questions */}
          {questions.map((q, i) => (
            <div key={i} style={{
              background: 'rgba(255, 255, 255, 0.95)',
              borderRadius: '20px',
              padding: '25px',
              marginBottom: '20px',
              border: '3px solid rgba(255, 255, 255, 0.8)',
              boxShadow: '0 8px 20px rgba(0,0,0,0.1)'
            }}>
              <div style={{
                color: '#333',
                fontSize: '1.3em',
                fontWeight: 'bold',
                marginBottom: '20px',
                display: 'flex',
                alignItems: 'center'
              }}>
                <span style={{
                  background: 'linear-gradient(45deg, #FF6B35, #F7931E)',
                  color: 'white',
                  width: '35px',
                  height: '35px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: '15px',
                  fontWeight: 'bold',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.2)'
                }}>
                  {i + 1}
                </span>
                {q.question}
              </div>
              
              <div style={{
                display: 'grid',
                gap: '12px'
              }}>
                {q.options.map(opt => (
                  <button
                    key={opt}
                    className="hover-bounce"
                    onClick={() => handleSelect(i, opt)}
                    style={{
                      background: selected[i] === opt 
                        ? 'linear-gradient(45deg, #2196F3, #64B5F6)' 
                        : 'linear-gradient(45deg, #f8f9fa, #e9ecef)',
                      color: selected[i] === opt ? 'white' : '#333',
                      border: selected[i] === opt ? '3px solid #fff' : '3px solid #ddd',
                      borderRadius: '15px',
                      padding: '15px 20px',
                      fontSize: '1.1em',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      textAlign: 'left',
                      boxShadow: selected[i] === opt 
                        ? '0 6px 15px rgba(33, 150, 243, 0.3)' 
                        : '0 4px 10px rgba(0,0,0,0.1)',
                      transform: selected[i] === opt ? 'scale(1.02)' : 'scale(1)',
                      textShadow: selected[i] === opt ? '1px 1px 2px rgba(0,0,0,0.2)' : 'none'
                    }}
                  >
                    <span style={{ marginRight: '10px' }}>
                      {selected[i] === opt ? '✅' : '⭕'}
                    </span>
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}

          {/* Submit button */}
          <div style={{ textAlign: 'center', marginTop: '30px' }}>
            <button
              onClick={handleSubmit}
              disabled={Object.keys(selected).length !== questions.length}
              className="hover-bounce"
              style={{
                padding: '20px 50px',
                fontSize: '1.4em',
                fontWeight: 'bold',
                background: Object.keys(selected).length === questions.length 
                  ? 'linear-gradient(45deg, #4CAF50, #8BC34A, #CDDC39)' 
                  : 'linear-gradient(45deg, #ccc, #ddd)',
                color: Object.keys(selected).length === questions.length ? 'white' : '#999',
                border: 'none',
                borderRadius: '30px',
                cursor: Object.keys(selected).length === questions.length ? 'pointer' : 'not-allowed',
                boxShadow: Object.keys(selected).length === questions.length 
                  ? '0 8px 25px rgba(76, 175, 80, 0.4)' 
                  : '0 4px 10px rgba(0,0,0,0.1)',
                transition: 'all 0.3s ease',
                textShadow: Object.keys(selected).length === questions.length 
                  ? '2px 2px 4px rgba(0,0,0,0.3)' 
                  : 'none'
              }}
            >
              🎯 Check My Answers! 🎯
            </button>
          </div>
        </div>
      )}

      {/* Results */}
      {showResults && (
        <div style={{
          background: 'rgba(255, 255, 255, 0.95)',
          borderRadius: '20px',
          padding: '30px',
          textAlign: 'center',
          border: '3px solid rgba(255, 255, 255, 0.8)',
          boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
        }}>
          <div style={{
            fontSize: '4em',
            marginBottom: '15px',
            animation: 'celebrate 2s ease-in-out infinite'
          }}>
            {getScoreEmoji()}
          </div>
          
          <h3 style={{
            color: '#333',
            fontSize: '2em',
            marginBottom: '15px',
            fontFamily: 'Comic Sans MS, cursive'
          }}>
            Quiz Complete! 🎊
          </h3>
          
          <div style={{
            background: 'linear-gradient(45deg, #4CAF50, #8BC34A)',
            color: 'white',
            padding: '20px',
            borderRadius: '15px',
            marginBottom: '20px',
            fontSize: '1.5em',
            fontWeight: 'bold',
            textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
          }}>
            Your Score: {score} / {questions.length}
          </div>
          
          <div style={{
            fontSize: '1.3em',
            color: '#333',
            fontWeight: 'bold',
            marginBottom: '25px'
          }}>
            {getScoreMessage()}
          </div>

          {/* Answer review */}
          <div style={{ textAlign: 'left' }}>
            <h4 style={{
              color: '#333',
              fontSize: '1.4em',
              marginBottom: '15px',
              textAlign: 'center'
            }}>📝 Answer Review:</h4>
            
            {questions.map((q, i) => (
              <div key={i} style={{
                marginBottom: '15px',
                padding: '15px',
                background: 'rgba(248, 249, 250, 0.8)',
                borderRadius: '12px',
                border: '2px solid #e9ecef'
              }}>
                <div style={{
                  color: '#333',
                  fontWeight: 'bold',
                  marginBottom: '8px'
                }}>
                  {i + 1}. {q.question}
                </div>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  fontSize: '0.95em'
                }}>
                  <span style={{ marginRight: '10px' }}>
                    {selected[i] === q.answer ? '✅' : '❌'}
                  </span>
                  <span style={{
                    color: selected[i] === q.answer ? '#4CAF50' : '#FF5722',
                    fontWeight: 'bold'
                  }}>
                    Your answer: {selected[i] || 'Not answered'}
                  </span>
                  {selected[i] !== q.answer && (
                    <span style={{
                      marginLeft: '15px',
                      color: '#4CAF50',
                      fontWeight: 'bold'
                    }}>
                      ✓ Correct: {q.answer}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
          
          <button
            onClick={() => {
              setShowResults(false);
              setSelected({});
              setScore(null);
            }}
            className="hover-bounce"
            style={{
              padding: '15px 30px',
              fontSize: '1.2em',
              fontWeight: 'bold',
              background: 'linear-gradient(45deg, #2196F3, #64B5F6)',
              color: 'white',
              border: 'none',
              borderRadius: '25px',
              cursor: 'pointer',
              boxShadow: '0 6px 20px rgba(33, 150, 243, 0.3)',
              marginTop: '20px',
              textShadow: '1px 1px 2px rgba(0,0,0,0.3)'
            }}
          >
            🔄 Try Again!
          </button>
        </div>
      )}
    </div>
  );
}

export default Quiz;
