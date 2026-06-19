export default function CareerList({ careerScores, activeCareer, compareCareers = [], onSelectCareer, onToggleCompare }) {
  return (
    <div className="career-grid">
      {careerScores.map((career) => (
        <button
          key={career.career}
          type="button"
          className={`career-card ${activeCareer === career.career ? 'is-active' : ''} ${compareCareers.includes(career.career) ? 'is-comparing' : ''}`}
          onClick={() => onSelectCareer(career.career)}
        >
          <div className="career-card__header">
            <span className="career-card__label">{career.career}</span>
            <button
              type="button"
              className="compare-toggle"
              onClick={(e) => {
                e.stopPropagation()
                onToggleCompare(career.career)
              }}
              title={compareCareers.includes(career.career) ? 'Remove from comparison' : 'Add to comparison'}
            >
              {compareCareers.includes(career.career) ? '✓' : '+'}
            </button>
          </div>
          <strong>{career.readiness}% ready</strong>
          <small>
            {career.matchedCount}/{career.totalSkills} skills matched
          </small>
        </button>
      ))}
    </div>
  )
}
