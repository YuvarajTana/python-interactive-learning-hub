import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, Lock, PlayCircle, Trophy, Star, Clock } from 'lucide-react';
import { useAppContext } from '../../hooks/useAppContext';
import { categories } from '../../data/lessons';

export function Sidebar() {
  const { state, dispatch } = useAppContext();

  const currentCategory = categories.find(cat => cat.id === state.currentCategory);

  const handleLessonClick = (lessonId: string) => {
    dispatch({ type: 'SET_LESSON', payload: lessonId });
  };

  const getLessonIcon = (lesson: any, index: number) => {
    if (state.completedLessons.has(lesson.id)) {
      return <CheckCircle size={18} className="lesson-icon completed" />;
    } else if (state.currentLesson === lesson.id) {
      return <PlayCircle size={18} className="lesson-icon active" />;
    } else if (index === 0 || (currentCategory?.lessons[index - 1]?.id && state.completedLessons.has(currentCategory.lessons[index - 1].id))) {
      return <PlayCircle size={18} className="lesson-icon available" />;
    } else {
      return <Lock size={18} className="lesson-icon locked" />;
    }
  };

  const isLessonUnlocked = (index: number) => {
    return index === 0 || (currentCategory?.lessons[index - 1]?.id && state.completedLessons.has(currentCategory.lessons[index - 1].id));
  };

  const getCategoryProgress = () => {
    if (!currentCategory) return 0;
    const completedInCategory = currentCategory.lessons.filter(lesson => 
      state.completedLessons.has(lesson.id)
    ).length;
    return Math.round((completedInCategory / currentCategory.lessons.length) * 100);
  };

  if (!currentCategory) return null;

  return (
    <div className="sidebar">
      <div className="sidebar-section">
        {/* Enhanced Header with Progress */}
        <div className="sidebar-header">
          <div className="header-content">
            <div className="category-info">
              <span className="category-icon">{currentCategory.icon}</span>
              <div className="category-details">
                <span className="category-name">{currentCategory.name}</span>
                <span className="category-progress">{getCategoryProgress()}% Complete</span>
              </div>
            </div>
            <div className="category-badge">
              <Trophy size={16} />
            </div>
          </div>
          
          {/* Category Progress Bar */}
          <div className="category-progress-bar">
            <motion.div 
              className="category-progress-fill"
              initial={{ width: 0 }}
              animate={{ width: `${getCategoryProgress()}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </div>
        </div>
        
        {/* Enhanced Lesson List */}
        <div className="sidebar-content">
          <AnimatePresence>
            {currentCategory.lessons.map((lesson, index) => {
              const isUnlocked = isLessonUnlocked(index);
              const isCompleted = state.completedLessons.has(lesson.id);
              const isActive = state.currentLesson === lesson.id;
              
              return (
                <motion.div
                  key={lesson.id}
                  className={`step-item ${
                    isActive ? 'active' : ''
                  } ${
                    isCompleted ? 'completed' : ''
                  } ${
                    !isUnlocked ? 'locked' : ''
                  }`}
                  onClick={() => isUnlocked && handleLessonClick(lesson.id)}
                  whileHover={isUnlocked ? { x: 8, scale: 1.02 } : {}}
                  whileTap={isUnlocked ? { scale: 0.98 } : {}}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                >
                  {/* Lesson Number/Icon */}
                  <div className="step-icon-container">
                    {getLessonIcon(lesson, index)}
                    <div className="step-number">{index + 1}</div>
                  </div>
                  
                  {/* Lesson Content */}
                  <div className="step-content">
                    <div className="step-title">{lesson.title}</div>
                    <div className="step-meta">
                      <span className="step-duration">
                        <Clock size={12} />
                        {lesson.meta.duration}
                      </span>
                      <span className={`step-difficulty ${lesson.meta.difficulty.toLowerCase()}`}>
                        {lesson.meta.difficulty}
                      </span>
                    </div>
                    <div className="step-subtitle">{lesson.subtitle}</div>
                  </div>
                  
                  {/* Completion Badge */}
                  {isCompleted && (
                    <motion.div
                      className="completion-badge"
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    >
                      <Star size={16} />
                    </motion.div>
                  )}
                  
                  {/* Progress Indicator */}
                  {isActive && (
                    <motion.div
                      className="active-indicator"
                      layoutId="activeIndicator"
                      initial={false}
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
          
          {/* Overall Progress Summary */}
          <motion.div 
            className="progress-summary"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div className="summary-header">
              <Trophy size={16} />
              <span>Learning Progress</span>
            </div>
            <div className="summary-stats">
              <div className="summary-stat">
                <span className="stat-value">{state.completedLessons.size}</span>
                <span className="stat-label">Completed</span>
              </div>
              <div className="summary-stat">
                <span className="stat-value">{categories.reduce((total, cat) => total + cat.lessons.length, 0)}</span>
                <span className="stat-label">Total</span>
              </div>
              <div className="summary-stat">
                <span className="stat-value">{Math.round((state.completedLessons.size / categories.reduce((total, cat) => total + cat.lessons.length, 0)) * 100)}%</span>
                <span className="stat-label">Progress</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
} 