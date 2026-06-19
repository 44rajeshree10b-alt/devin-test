export default function SkillRecommendations({ missingSkills, learningResources }) {
  if (!missingSkills || missingSkills.length === 0) {
    return null
  }

  return (
    <div className="skill-recommendations">
      <div className="section-heading" style={{ marginBottom: '12px' }}>
        <span className="section-label">Learning Path</span>
        <h2>Skill Recommendations</h2>
      </div>
      <div className="recommendations-grid">
        {missingSkills.map((skill) => {
          const resourceUrl = learningResources[skill] || learningResources[skill.toLowerCase()]
          return (
            <div key={skill} className="recommendation-card">
              <span className="recommendation-skill">{skill}</span>
              {resourceUrl ? (
                <a
                  href={resourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="recommendation-link"
                >
                  Learn →
                </a>
              ) : (
                <span className="recommendation-no-link">Search resources</span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
