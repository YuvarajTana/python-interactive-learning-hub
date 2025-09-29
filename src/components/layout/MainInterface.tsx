// ENHANCED: Added motion imports for smooth animations and transitions
import { motion } from 'framer-motion';
import { useAppContext } from '../../hooks/useAppContext';
import { categories } from '../../data/lessons';
import { Sidebar } from './Sidebar';
import { LessonContent } from '../lessons/LessonContent';

export function MainInterface() {
  const { state, dispatch } = useAppContext();

  const handleTabClick = (categoryId: string) => {
    dispatch({ type: 'SET_CATEGORY', payload: categoryId });
  };

  return (
    <div className="main-interface">
      {/* ENHANCED: Tabs system with horizontal layout and no movement animations */}
      <div className="tabs-container">
        <div></div> {/* Empty div for the first grid column (sidebar space) */}
        <div className="tabs-wrapper">
          {/* ENHANCED: Category Tabs displayed horizontally on same line without movement */}
          {categories.map((category) => (
            <div
              key={category.id}
              className={`tab ${state.currentCategory === category.id ? 'active' : ''}`}
              onClick={() => handleTabClick(category.id)}
            >
              <span className="tab-icon">{category.icon}</span>
              <span>{category.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="content-wrapper">
        <Sidebar />
        <div className="main-content-area">
          {/* ADDED: Category Description Section - displays 5-line descriptions for each category */}
          <motion.div 
            className="category-description"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            key={state.currentCategory}
          >
            <div className="description-header">
              <span className="category-emoji">{categories.find(c => c.id === state.currentCategory)?.icon}</span>
              <h2>{categories.find(c => c.id === state.currentCategory)?.name}</h2>
            </div>
            <div className="description-content">
              {categories.find(c => c.id === state.currentCategory)?.description?.map((line, index) => (
                <motion.p 
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                >
                  {line}
                </motion.p>
              ))}
            </div>
          </motion.div>
          <LessonContent />
        </div>
      </div>
    </div>
  );
}