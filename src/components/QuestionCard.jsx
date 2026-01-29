import './QuestionCard.css';

export default function QuestionCard({symbol, options, onChoose, disabled}){
    return (
        <div className="question-card">
            <div className="question">Qual é esse elemento?</div>
            <div className="symbol-display">{symbol}</div>

            <div className="options">
                {options.map((opt, idx)=> (
                    <button key={idx} className={`option ${opt.status||''}`} onClick={()=>onChoose(opt.name)} disabled={disabled}>
                        <div className="opt-content">{opt.name}</div>
                    </button>
                ))}
            </div>
        </div>
    );
}
