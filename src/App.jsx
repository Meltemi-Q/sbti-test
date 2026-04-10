import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { questions, specialQuestions } from './data/questions';
import { dimensionOrder, DIM_EXPLANATIONS, dimensionMeta } from './data/types';
import { computeResult } from './utils/scoring';
import { CheckCircle2, ChevronLeft, RotateCcw, Beer, Trash2 } from 'lucide-react';

const ProgressBar = ({ current, total }) => (
  <div className="w-full bg-emerald-100 h-2 rounded-full overflow-hidden">
    <motion.div 
      initial={{ width: 0 }}
      animate={{ width: `${(current / total) * 100}%` }}
      className="bg-emerald-600 h-full"
    />
  </div>
);

const App = () => {
  const [screen, setScreen] = useState('intro');
  const [answers, setAnswers] = useState({});
  const [shuffledQuestions, setShuffledQuestions] = useState([]);

  const startTest = () => {
    const q = [...questions].sort(() => Math.random() - 0.5);
    const insertIdx = Math.floor(Math.random() * q.length);
    q.splice(insertIdx, 0, specialQuestions[0]);
    setShuffledQuestions(q);
    setAnswers({});
    setScreen('test');
  };

  const visibleQuestions = useMemo(() => {
    const q = [...shuffledQuestions];
    const drinkIdx = q.findIndex(x => x.id === 'drink_gate_q1');
    if (drinkIdx !== -1 && answers['drink_gate_q1'] === 3) {
      q.splice(drinkIdx + 1, 0, specialQuestions[1]);
    }
    return q;
  }, [shuffledQuestions, answers]);

  const progress = visibleQuestions.filter(q => answers[q.id]).length;
  const isComplete = progress === visibleQuestions.length;

  const result = useMemo(() => {
    if (screen !== 'result') return null;
    return computeResult(answers, questions, specialQuestions);
  }, [screen, answers]);

  if (screen === 'intro') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-8 max-w-2xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold border border-emerald-200 mb-4 inline-block">
            SBTI - SILI BTI
          </span>
          <h1 className="text-5xl font-black tracking-tight text-gray-900 mb-4">
            你的灵魂，<br/><span className="text-emerald-600">到底有多离谱？</span>
          </h1>
          <p className="text-gray-500 text-lg">
            SBTI：全网最毒舌的人格判决书。<br/>在这里，没有性格，只有“罪名”。
          </p>
        </motion.div>

        <button 
          onClick={startTest}
          className="px-8 py-4 bg-emerald-600 text-white rounded-2xl font-bold text-xl shadow-xl shadow-emerald-200 hover:bg-emerald-700 transition-all active:scale-95"
        >
          接受灵魂审判
        </button>

        <div className="flex flex-col text-sm text-gray-400 space-y-1">
          <p>原作者：B站@蛆肉儿串儿</p>
          <div className="flex items-center justify-center space-x-4 pt-4">
            <span className="flex items-center hover:text-gray-600">
              Source
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (screen === 'test') {
    return (
      <div className="max-w-xl mx-auto p-4 md:p-8 space-y-8">
        <div className="sticky top-0 bg-white/80 backdrop-blur-md z-10 py-4 border-b border-emerald-100">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-bold text-emerald-600">测试进度</span>
            <span className="text-sm text-gray-400">{progress} / {visibleQuestions.length}</span>
          </div>
          <ProgressBar current={progress} total={visibleQuestions.length} />
        </div>

        <div className="space-y-12">
          {visibleQuestions.map((q, idx) => (
            <motion.div 
              key={q.id}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              className="space-y-6"
            >
              <div className="flex items-center space-x-2">
                <span className="w-8 h-8 flex items-center justify-center bg-gray-100 rounded-lg text-xs font-bold text-gray-500">
                  {idx + 1}
                </span>
                <span className="text-xs text-gray-400 uppercase tracking-widest">
                  {q.special ? '隐藏关卡' : '灵魂拷问'}
                </span>
              </div>
              <h2 className="text-xl font-medium leading-relaxed text-gray-800">
                {q.text}
              </h2>
              <div className="grid gap-3">
                {q.options.map((opt, optIdx) => (
                  <button
                    key={optIdx}
                    onClick={() => setAnswers(prev => ({ ...prev, [q.id]: opt.value }))}
                    className={`flex items-center p-4 rounded-xl border-2 transition-all text-left ${
                      answers[q.id] === opt.value 
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-900' 
                        : 'border-gray-100 hover:border-emerald-200 bg-white'
                    }`}
                  >
                    <span className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mr-3 text-xs font-bold ${
                      answers[q.id] === opt.value ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-gray-200 text-gray-400'
                    }`}>
                      {String.fromCharCode(65 + optIdx)}
                    </span>
                    {opt.label}
                  </button>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="pt-12 pb-24 flex flex-col items-center space-y-4">
          <button
            disabled={!isComplete}
            onClick={() => {
              window.scrollTo({ top: 0, behavior: 'smooth' });
              setScreen('result');
            }}
            className={`w-full py-5 rounded-2xl font-bold text-xl transition-all shadow-lg ${
              isComplete 
                ? 'bg-emerald-600 text-white shadow-emerald-200 hover:bg-emerald-700' 
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            }`}
          >
            {isComplete ? '查看我的罪名' : '请先交代完所有问题'}
          </button>
          <button 
            onClick={() => setScreen('intro')}
            className="text-gray-400 text-sm hover:text-gray-600 flex items-center"
          >
            <ChevronLeft className="w-4 h-4 mr-1"/> 返回首页
          </button>
        </div>
      </div>
    );
  }

  if (screen === 'result' && result) {
    const { finalType, modeKicker, badge, sub, levels, rawScores, special } = result;
    return (
      <div className="max-w-2xl mx-auto p-4 md:p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
        <div className="bg-white rounded-[2rem] border border-emerald-100 p-8 md:p-12 shadow-2xl shadow-emerald-100 space-y-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5">
             <Beer className="w-32 h-32"/>
          </div>

          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="flex-1 space-y-4">
              <span className="text-xs font-bold text-emerald-600 tracking-widest uppercase">{modeKicker}</span>
              <h1 className="text-6xl font-black text-gray-900">
                {finalType.code}
                <span className="text-3xl font-normal text-gray-400 ml-3">({finalType.cn})</span>
              </h1>
              <div className="inline-flex items-center px-4 py-2 bg-emerald-50 text-emerald-700 rounded-full text-sm font-bold border border-emerald-100">
                {badge}
              </div>
              <p className="text-gray-400 text-sm italic">{sub}</p>
            </div>
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full md:w-48 aspect-square bg-gray-50 rounded-2xl overflow-hidden border border-gray-100 flex-shrink-0"
            >
              <img 
                src={`/image/${finalType.code}.png`} 
                alt={finalType.cn}
                className="w-full h-full object-cover"
                onError={(e) => {
                  // Fallback for .jpg extensions like Dior-s.jpg or JOKE-R.jpg
                  if (e.target.src.endsWith('.png')) {
                    e.target.src = e.target.src.replace('.png', '.jpg');
                  }
                }}
              />
            </motion.div>
          </div>

          <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
            <p className="text-lg leading-loose text-gray-700">
              {finalType.desc}
            </p>
          </div>

          <div className="space-y-6">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest">十五维度剖析</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dimensionOrder.map(dim => (
                <div key={dim} className="p-4 bg-white border border-gray-100 rounded-xl">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-gray-800">{dimensionMeta[dim].name}</span>
                    <span className="text-emerald-600 font-black">{levels[dim]}</span>
                  </div>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    {DIM_EXPLANATIONS[dim][levels[dim]]}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-8 border-t border-gray-100">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
              <button 
                onClick={() => setScreen('intro')}
                className="flex items-center text-emerald-600 font-bold hover:text-emerald-700"
              >
                <RotateCcw className="w-5 h-5 mr-2"/> 重新测试
              </button>
              <div className="text-[10px] text-gray-300 max-w-xs text-right leading-relaxed">
                本测试仅供娱乐，别拿它当诊断、面试、相亲、分手、招魂、算命或人生判决书。
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default App;
