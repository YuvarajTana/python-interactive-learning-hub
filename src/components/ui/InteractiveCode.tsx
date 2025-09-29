// ENHANCED: Interactive Code component with Monaco Editor, real-time validation, and gamification
import { Play, RotateCcw, Zap, CheckCircle, AlertCircle, Lightbulb, Code2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppContext } from '../../hooks/useAppContext';
import Editor from '@monaco-editor/react';
import { useState, useEffect, useRef } from 'react';

interface InteractiveCodeProps {
  lessonId: string;
  defaultCode: string;
  simulatedOutput: string;
}

interface CodeValidation {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  hints: string[];
}

interface ExecutionResult {
  output: string;
  status: 'success' | 'error' | 'running';
  executionTime?: number;
}

// ENHANCED: Interactive Code component with professional Monaco Editor and gamification features
export function InteractiveCode({ lessonId, defaultCode, simulatedOutput }: InteractiveCodeProps) {
  const { dispatch } = useAppContext();
  const [code, setCode] = useState(defaultCode);
  const [result, setResult] = useState<ExecutionResult>({ output: '', status: 'success' });
  const [isRunning, setIsRunning] = useState(false);
  const [validation, setValidation] = useState<CodeValidation>({ isValid: true, errors: [], warnings: [], hints: [] });
  const [showHints, setShowHints] = useState(false);
  const [hasModified, setHasModified] = useState(false);
  const editorRef = useRef<any>(null);

  // Reset code when lesson changes
  useEffect(() => {
    setCode(defaultCode);
    setResult({ output: '', status: 'success' });
    setValidation({ isValid: true, errors: [], warnings: [], hints: [] });
    setHasModified(false);
    setShowHints(false);
  }, [lessonId, defaultCode]);

  // Validate code in real-time
  useEffect(() => {
    if (hasModified) {
      validateCode(code);
    }
  }, [code, hasModified]);

  const validateCode = (currentCode: string) => {
    const errors: string[] = [];
    const warnings: string[] = [];
    const hints: string[] = [];

    // Basic Python syntax validation
    const lines = currentCode.split('\n');
    let hasFunction = false;
    let hasLoop = false;
    let hasConditional = false;

    lines.forEach((line, index) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) return;

      // Check for common syntax errors
      if (trimmed.includes('print(') && !trimmed.includes(')')) {
        errors.push(`Line ${index + 1}: Missing closing parenthesis in print statement`);
      }
      
      if (trimmed.endsWith(':') && !trimmed.match(/^(if|elif|else|for|while|def|class|try|except|finally|with)\b/)) {
        warnings.push(`Line ${index + 1}: Unexpected colon - check syntax`);
      }

      // Track code complexity
      if (trimmed.startsWith('def ')) hasFunction = true;
      if (trimmed.match(/^(for|while)\b/)) hasLoop = true;
      if (trimmed.match(/^(if|elif)\b/)) hasConditional = true;
    });

    // Provide educational hints
    if (!hasFunction && currentCode.length > 100) {
      hints.push('💡 Consider organizing your code into functions for better readability!');
    }
    if (!hasLoop && currentCode.includes('print(') && currentCode.split('print(').length > 3) {
      hints.push('💡 You could use a loop to avoid repeating similar print statements!');
    }
    if (currentCode.includes('=') && !hasConditional) {
      hints.push('💡 Try using conditional statements (if/else) to make your code more dynamic!');
    }

    setValidation({ isValid: errors.length === 0, errors, warnings, hints });
  };

  const handleRunCode = async () => {
    if (!validation.isValid) {
      setResult({ 
        output: 'Please fix the errors before running the code:\n' + validation.errors.join('\n'), 
        status: 'error' 
      });
      return;
    }

    setIsRunning(true);
    const startTime = Date.now();
    setResult({ output: 'Running code...', status: 'running' });
    
    // Simulate code execution with variable delay based on code complexity
    const executionDelay = Math.min(2000, 500 + code.length * 2);
    await new Promise(resolve => setTimeout(resolve, executionDelay));
    
    const executionTime = Date.now() - startTime;
    
    // Simulate successful execution
    setResult({ 
      output: simulatedOutput, 
      status: 'success',
      executionTime
    });
    setIsRunning(false);
    
    // Mark lesson as completed when code is run successfully
    dispatch({ type: 'COMPLETE_LESSON', payload: lessonId });
  };

  const handleResetCode = () => {
    setCode(defaultCode);
    setResult({ output: '', status: 'success' });
    setValidation({ isValid: true, errors: [], warnings: [], hints: [] });
    setHasModified(false);
    setShowHints(false);
  };

  const handleCodeChange = (value: string | undefined) => {
    if (value !== undefined) {
      setCode(value);
      setHasModified(value !== defaultCode);
    }
  };

  const formatCode = () => {
    // Simple Python code formatting
    const lines = code.split('\n');
    let indentLevel = 0;
    const formatted = lines.map(line => {
      const trimmed = line.trim();
      if (!trimmed) return '';
      
      if (trimmed.startsWith('except') || trimmed.startsWith('elif') || trimmed.startsWith('else') || trimmed.startsWith('finally')) {
        return '    '.repeat(Math.max(0, indentLevel - 1)) + trimmed;
      }
      
      const result = '    '.repeat(indentLevel) + trimmed;
      
      if (trimmed.endsWith(':')) {
        indentLevel++;
      }
      
      return result;
    });
    
    setCode(formatted.join('\n'));
  };

  return (
    <div className="interactive-section">
      <div className="interactive-header">
        <Code2 size={20} className="header-icon" />
        <span>Interactive Python Editor</span>
        {hasModified && (
          <motion.span 
            className="modified-indicator"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
          >
            Modified
          </motion.span>
        )}
      </div>
      
      {/* Code Validation Status */}
      <AnimatePresence>
        {(validation.errors.length > 0 || validation.warnings.length > 0) && (
          <motion.div 
            className="validation-panel"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            {validation.errors.map((error, index) => (
              <div key={index} className="validation-item error">
                <AlertCircle size={16} />
                {error}
              </div>
            ))}
            {validation.warnings.map((warning, index) => (
              <div key={index} className="validation-item warning">
                <AlertCircle size={16} />
                {warning}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Monaco Editor */}
      <div className="editor-container">
        <Editor
          height="300px"
          defaultLanguage="python"
          value={code}
          onChange={handleCodeChange}
          theme="vs-dark"
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            lineNumbers: 'on',
            roundedSelection: false,
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 4,
            insertSpaces: true,
            wordWrap: 'on',
            suggestOnTriggerCharacters: true,
            quickSuggestions: {
              other: true,
              comments: true,
              strings: true
            },
            snippetSuggestions: 'inline',
            folding: true,
            foldingHighlight: true,
            foldingStrategy: 'indentation',
            showFoldingControls: 'always',
            matchBrackets: 'always',
            autoIndent: 'full',
            formatOnPaste: true,
            formatOnType: true
          }}
          onMount={(editor) => {
            editorRef.current = editor;
          }}
        />
      </div>
      
      <div className="editor-controls">
        <div className="button-group">
          <motion.button
            className={`btn btn-primary ${!validation.isValid ? 'disabled' : ''}`}
            onClick={handleRunCode}
            disabled={isRunning || !validation.isValid}
            whileHover={{ scale: validation.isValid ? 1.05 : 1 }}
            whileTap={{ scale: validation.isValid ? 0.95 : 1 }}
          >
            <Play size={16} />
            {isRunning ? 'Running...' : 'Run Code'}
          </motion.button>
          
          <motion.button
            className="btn btn-secondary"
            onClick={handleResetCode}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <RotateCcw size={16} />
            Reset
          </motion.button>
          
          <motion.button
            className="btn btn-tertiary"
            onClick={formatCode}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            title="Format Code"
          >
            <Code2 size={16} />
            Format
          </motion.button>
          
          {validation.hints.length > 0 && (
            <motion.button
              className="btn btn-hint"
              onClick={() => setShowHints(!showHints)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Lightbulb size={16} />
              Hints ({validation.hints.length})
            </motion.button>
          )}
        </div>
        
        {result.executionTime && (
          <div className="execution-info">
            Executed in {result.executionTime}ms
          </div>
        )}
      </div>
      
      {/* Hints Panel */}
      <AnimatePresence>
        {showHints && validation.hints.length > 0 && (
          <motion.div
            className="hints-panel"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <div className="hints-header">
              <Lightbulb size={16} />
              Helpful Hints
            </div>
            {validation.hints.map((hint, index) => (
              <div key={index} className="hint-item">
                {hint}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Output Window */}
      <AnimatePresence>
        {result.output && (
          <motion.div
            className={`output-window ${result.status}`}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="output-header">
              {result.status === 'success' && <CheckCircle size={16} />}
              {result.status === 'error' && <AlertCircle size={16} />}
              {result.status === 'running' && <Zap size={16} className="spinning" />}
              <span>{result.status === 'running' ? 'Executing...' : 'Output'}</span>
            </div>
            <pre className="output-content">{result.output}</pre>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}