import { useState, useEffect } from 'react';
import { Brain, CheckCircle, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Quiz as QuizType } from '../../types';

interface QuizProps {
  quiz: QuizType;
  lessonId: string;
}

export function Quiz({ quiz, lessonId }: QuizProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [answered, setAnswered] = useState(false);

  // ADDED: Reset quiz state when lesson changes to ensure fresh quiz for each concept
  useEffect(() => {
    setSelectedAnswer(null);
    setShowExplanation(false);
    setAnswered(false);
  }, [lessonId]);

  const handleOptionClick = (index: number) => {
    if (answered) return;

    setSelectedAnswer(index);
    setAnswered(true);
    setShowExplanation(true);
  };

  const resetQuiz = () => {
    setSelectedAnswer(null);
    setShowExplanation(false);
    setAnswered(false);
  };

  return (
    <div className="quiz-section">
      <div className="quiz-title">
        <Brain size={20} />
        Quick Check
      </div>
      
      <div className="quiz-question">
        {quiz.question}
      </div>
      
      <div className="quiz-options">
        {quiz.options.map((option, index) => (
          <motion.div
            key={index}
            className={`quiz-option ${
              answered && selectedAnswer === index
                ? option.isCorrect
                  ? 'correct'
                  : 'incorrect'
                : ''
            }`}
            onClick={() => handleOptionClick(index)}
            whileHover={!answered ? { y: -2 } : {}}
            whileTap={!answered ? { scale: 0.98 } : {}}
            style={{
              cursor: answered ? 'default' : 'pointer',
              pointerEvents: answered ? 'none' : 'auto',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {answered && selectedAnswer === index && (
                option.isCorrect ? (
                  <CheckCircle size={20} color="#28a745" />
                ) : (
                  <XCircle size={20} color="#dc3545" />
                )
              )}
              <span>{option.text}</span>
            </div>
          </motion.div>
        ))}
      </div>
      
      <AnimatePresence>
        {showExplanation && selectedAnswer !== null && (
          <motion.div
            className="quiz-explanation show"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* EDITED: Conditional feedback display - success message for correct answers, error message for wrong answers */}
            {quiz.options[selectedAnswer].isCorrect ? (
              // ADDED: Success feedback section with green styling and no Try Again button
              <div className="quiz-feedback-success">
                <div className="feedback-message">
                  <CheckCircle size={20} style={{ color: '#28a745' }} />
                  <strong style={{ color: '#28a745' }}>Correct!</strong>
                </div>
                <div className="feedback-explanation">
                  <strong>Explanation:</strong> {quiz.options[selectedAnswer].explanation}
                </div>
              </div>
            ) : (
              // ADDED: Error feedback section with red styling and Try Again button
              <div className="quiz-feedback-error">
                <div className="feedback-message">
                  <XCircle size={20} style={{ color: '#dc3545' }} />
                  <strong style={{ color: '#dc3545' }}>Oops! The answer is wrong</strong>
                </div>
                <div className="feedback-explanation">
                  <strong>Explanation:</strong> {quiz.options[selectedAnswer].explanation}
                </div>
                {/* EDITED: Try Again button now only appears for wrong answers */}
                <div style={{ marginTop: '15px' }}>
                  <motion.button
                    className="btn btn-secondary"
                    onClick={resetQuiz}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    style={{ fontSize: '12px', padding: '8px 16px' }}
                  >
                    Try Again
                  </motion.button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
} 