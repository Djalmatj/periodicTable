import { useEffect, useState } from 'react';
import elements from '../data/elements';
import QuestionCard from './QuestionCard';
import './QuizGame.css';

function shuffle(a){
    return a.sort(()=>Math.random()-0.5);
}

// Som de click
function playClickSound(){
    try{
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = 800;
        osc.type = 'sine';
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.05);
    }catch(e){}
}

// Som de "quá" para erro
function playErrorSound(){
    try{
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const notes = [400, 300, 350, 280];
        const dur = 0.15;
        notes.forEach((freq, i)=>{
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.frequency.value = freq;
            osc.type = 'sine';
            const st = ctx.currentTime + i*dur;
            gain.gain.setValueAtTime(0.4, st);
            gain.gain.exponentialRampToValueAtTime(0.05, st + dur);
            osc.start(st);
            osc.stop(st + dur);
        });
    }catch(e){}
}

export default function QuizGame(){
    const [pool, setPool] = useState([]);
    const [current, setCurrent] = useState(null);
    const [options, setOptions] = useState([]);
    const [started, setStarted] = useState(false);
    const [disabled, setDisabled] = useState(false);
    const [feedback, setFeedback] = useState('');
    const [correctCount, setCorrectCount] = useState(0);
    const [record, setRecord] = useState(()=> Number(localStorage.getItem('pt_record')||0));
    const [attempts, setAttempts] = useState(0);
    const [showNewGame, setShowNewGame] = useState(false);
    const [celebrate, setCelebrate] = useState(false);

    useEffect(()=>{
        setPool(elements.map(e=>({...e}))); // full copy
    },[]);

    useEffect(()=>{
        if(started && pool.length>0){
            nextRound();
        }
    },[started]);

    useEffect(()=>{
        if(correctCount>record){
            setRecord(correctCount);
            localStorage.setItem('pt_record', String(correctCount));
        }
    },[correctCount]);

    function startGame(){
        setPool(elements.map(e=>({...e}))); // reset
        setCorrectCount(0);
        setAttempts(attempts+1); // incrementa tentativa ao clicar novo jogo
        setFeedback('');
        setStarted(true);
        setShowNewGame(false);
        setCelebrate(false);
    }

    function makeOptions(target){
        const others = elements.filter(e=> e.number!==target.number);
        const sampled = shuffle(others).slice(0,3).map(e=>({name:e.name}));
        const opts = shuffle([{name:target.name},{...sampled[0]},{...sampled[1]},{...sampled[2]}]);
        return opts.map(o=>({name:o.name,status:''}));
    }

    function nextRound(){
        setDisabled(false);
        setFeedback('');
        setShowNewGame(false);

        if(pool.length===0){
            // player already finished
            setCelebrate(true);
            setFeedback('GAME OVER! Você é uma tabela Periódica Humana!');
            setStarted(false);
            return;
        }

        const idx = Math.floor(Math.random()*pool.length);
        const target = pool[idx];
        setCurrent(target);
        setOptions(makeOptions(target));
    }

    function getEncouragement(s){
        if(s===0) return 'Não foi dessa vez, tente novamente!';
        if(s>=1 && s<=5) return 'Você está indo Bem!';
        if(s>=6 && s<=10) return 'Você está ficando fera em Tabela Periódica!';
        return 'Ótimo! Você é compeão no assunto!';
    }

    function handleChoose(name){
        if(disabled) return;
        playClickSound();
        setDisabled(true);
        // Incrementa tentativas no PRIMEIRO clique
        if(correctCount === 0 && attempts === 0){
            setAttempts(1);
        }
        const correct = name === current.name;
        const newOptions = options.map(o=> ({...o, status: o.name===name ? (correct? 'correct':'wrong') : (o.name===current.name? 'correct':'')}));
        setOptions(newOptions);

        if(correct){
            const newPool = pool.filter(p=> p.number!==current.number);
            setPool(newPool);
            setCorrectCount(c=>c+1);
            const newStreak = correctCount+1;
            setFeedback('Acertou! ' + getEncouragement(newStreak));

            // celebration briefly if many in a row or if finished
            if(newPool.length===0){
                setCelebrate(true);
                setFeedback('GAME OVER! Você é uma tabela Periódica Humana!');
                setStarted(false);
                return;
            }

            // delay 2 segundos então próxima rodada
            setTimeout(()=>{
                nextRound();
            },2000);
        }else{
            // wrong
            playErrorSound();
            setFeedback('Que pena! ' + getEncouragement(0));
            setShowNewGame(true);
            setStarted(false);
        }
    }

    function handleTerminateGame(){
        setAttempts(0);
        setCorrectCount(0);
        setFeedback('');
        setShowNewGame(false);
        setCelebrate(false);
        setStarted(false);
    }

    function handleNewGame(){
        startGame();
    }

    return (
        <div className="quiz-container">
            <h1>Tabela Periódica - Quiz</h1>
            <p className="subtitle">Domine Tabela Periódica jogando!</p>

            <div className="hud">
                <div className="score">Acertos: <strong>{correctCount}</strong></div>
                <div className="record">Recorde: <strong>{record}</strong></div>
                <div className="streak">Tentativas: <strong>{attempts}</strong></div>
            </div>

            {!started && !showNewGame && !celebrate && (
                <div className="start-area">
                    <button className="start-btn" onClick={startGame}>Iniciar Jogo</button>
                    <img src="https://media.giphy.com/media/xT9IgEx8SbQ0teblUU/giphy.gif" alt="Química" className="chemistry-gif" />
                </div>
            )}

            {current && started && (
                <QuestionCard symbol={current.symbol} options={options} onChoose={handleChoose} disabled={disabled} feedback={feedback} />
            )}

            {feedback && <div className="round-feedback">{feedback}</div>}

            {showNewGame && (
                <div className="newgame-area">
                    <button className="newgame-btn" onClick={handleNewGame}>Novo Jogo</button>
                    <button className="terminate-btn" onClick={handleTerminateGame}>Terminar</button>
                </div>
            )}

            {celebrate && (
                <div className="celebration">
                    <div className="banner">PARABÉNS!</div>
                    <div className="sub">Você zerou todos os elementos!</div>
                    <div className="confetti"/>
                </div>
            )}
        </div>
    );
}
