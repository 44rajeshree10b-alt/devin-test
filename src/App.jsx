import { useEffect, useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from 'recharts'
import CareerList from './components/CareerList'
import InputForm from './components/InputForm'
import SkillRecommendations from './components/SkillRecommendations'
import { monthProgression as baseMonthProgression } from './data'
import { careers, careerOptions, careerMetadata, learningResources } from './data/careers'
import { calculateReadiness, findBestCareer, normalizeSkills } from './predictor'

const defaultProfile = {
  name: 'Titli',
  targetCareer: 'Frontend Developer',
  skills: 'HTML, CSS, JavaScript, React',
  goal: 'Build products people actually enjoy using.',
}

const chartTooltipProps = {
  contentStyle: {
    background: 'rgba(15, 23, 44, 0.96)',
    border: '1px solid rgba(182, 197, 255, 0.25)',
    borderRadius: 12,
    color: '#f8fbff',
  },
  labelStyle: { color: '#f8fbff' },
  itemStyle: { color: '#7df6d5' },
}

export default function App() {
  const [draftProfile, setDraftProfile] = useState(defaultProfile)
  const [activeProfile, setActiveProfile] = useState(defaultProfile)
  const [compareCareers, setCompareCareers] = useState([])

  useEffect(() => {
    document.title = 'FutureMe Simulator'
  }, [])

  const parsedSkills = useMemo(() => normalizeSkills(activeProfile.skills), [activeProfile.skills])
  const selectedCareerSkills = careers[activeProfile.targetCareer] ?? []
  const selectedMetadata = careerMetadata[activeProfile.targetCareer] ?? { difficulty: 'N/A', timeToLearn: 'N/A', salary: 'N/A' }

  const selectedReadiness = calculateReadiness(parsedSkills, selectedCareerSkills)

  const baselineReadiness = useMemo(() => {
    if (parsedSkills.length === 0) return 0
    const allCareerReadiness = careerOptions.map((career) => {
      const requiredSkills = careers[career] ?? []
      return calculateReadiness(parsedSkills, requiredSkills)
    })
    return Math.round(allCareerReadiness.reduce((a, b) => a + b, 0) / allCareerReadiness.length)
  }, [parsedSkills, careerOptions])

  const dynamicMonthProgression = useMemo(() => {
    const startReadiness = selectedReadiness
    const targetReadiness = 100
    const steps = 6
    const increment = (targetReadiness - startReadiness) / steps

    return baseMonthProgression.map((item, index) => ({
      month: item.month,
      readiness: Math.min(100, Math.round(startReadiness + (increment * (index + 1))))
    }))
  }, [selectedReadiness])

  const careerScores = useMemo(
    () =>
      careerOptions
        .map((career) => {
          const requiredSkills = careers[career] ?? []
          const readiness = calculateReadiness(parsedSkills, requiredSkills)
          const matchedSkills = requiredSkills.filter((skill) =>
            parsedSkills.includes(skill.toLowerCase()),
          )

          return {
            career,
            readiness,
            matchedCount: matchedSkills.length,
            totalSkills: requiredSkills.length,
            matchedSkills,
          }
        })
        .sort((left, right) => right.readiness - left.readiness),
    [careerOptions, parsedSkills],
  )

  const bestCareer = findBestCareer(parsedSkills, careers)

  const matchedSkills = selectedCareerSkills.filter((skill) =>
    parsedSkills.includes(skill.toLowerCase()),
  )

  const missingSkills = selectedCareerSkills.filter(
    (skill) => !parsedSkills.includes(skill.toLowerCase()),
  )

  const handleChange = (field, value) => {
    setDraftProfile((current) => ({
      ...current,
      [field]: value,
    }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setActiveProfile(draftProfile)
  }

  const handleReset = () => {
    setDraftProfile(defaultProfile)
    setActiveProfile(defaultProfile)
  }

  const handleExport = () => {
    const exportData = {
      profile: activeProfile,
      readiness: selectedReadiness,
      bestCareer: bestCareer,
      matchedSkills,
      missingSkills,
      metadata: selectedMetadata,
      timestamp: new Date().toISOString(),
    }
    const dataStr = JSON.stringify(exportData, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${activeProfile.name.replace(/\s+/g, '_')}_career_plan.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const toggleCompareCareer = (career) => {
    setCompareCareers((current) =>
      current.includes(career)
        ? current.filter((c) => c !== career)
        : current.length < 3
        ? [...current, career]
        : current,
    )
  }

  const radarData = [
    { subject: 'Technical', value: parsedSkills.filter(s => ['python', 'javascript', 'react', 'html', 'css', 'sql', 'node.js', 'docker', 'aws'].includes(s)).length * 20, fullMark: 100 },
    { subject: 'Design', value: parsedSkills.filter(s => ['figma', 'ux research', 'wireframing', 'prototyping', 'visual design', 'typography'].includes(s)).length * 20, fullMark: 100 },
    { subject: 'Business', value: parsedSkills.filter(s => ['marketing', 'seo', 'analytics', 'communication', 'strategy', 'sales'].includes(s)).length * 20, fullMark: 100 },
    { subject: 'Management', value: parsedSkills.filter(s => ['leadership', 'project management', 'team management', 'stakeholder management'].includes(s)).length * 20, fullMark: 100 },
    { subject: 'Creative', value: parsedSkills.filter(s => ['creative writing', 'content creation', 'composition', 'sketching', 'photography'].includes(s)).length * 20, fullMark: 100 },
  ]

  return (
    <div className="shell">
      <header className="hero panel">
        <div className="eyebrow-row">
          <span className="eyebrow">FutureMe Simulator</span>
          <span className="pill">Career readiness dashboard</span>
        </div>

        <div className="hero-copy">
          <p className="kicker">Predict the career path that fits your current skills and see what to improve next.</p>
          <h1>Complete your future career plan.</h1>
          <p className="lede">
            Compare your current skills with real career paths, calculate readiness, and follow a six-month growth roadmap.
          </p>
        </div>

        <div className="hero-metrics">
          <div className="metric">
            <span>{baselineReadiness}%</span>
            <strong>Baseline readiness</strong>
          </div>
          <div className="metric">
            <span>{selectedReadiness}%</span>
            <strong>Selected career fit</strong>
          </div>
          <div className="metric">
            <span>{bestCareer?.career ?? 'N/A'}</span>
            <strong>Best matched path</strong>
          </div>
        </div>
      </header>

      <main className="grid">
        <section className="panel controls">
          <div className="section-heading">
            <span className="section-label">Input</span>
            <h2>Tell us where you are now</h2>
          </div>

          <InputForm
            values={draftProfile}
            careerOptions={careerOptions}
            onChange={handleChange}
            onSubmit={handleSubmit}
            onReset={handleReset}
            onExport={handleExport}
          />

          <div className="section-heading" style={{ marginTop: '24px' }}>
            <span className="section-label">Career fit</span>
            <h2>Compare paths</h2>
          </div>

          <CareerList
            careerScores={careerScores}
            activeCareer={activeProfile.targetCareer}
            compareCareers={compareCareers}
            onSelectCareer={(career) => {
              handleChange('targetCareer', career)
              setActiveProfile((current) => ({ ...current, targetCareer: career }))
            }}
            onToggleCompare={toggleCompareCareer}
          />

          {compareCareers.length > 0 && (
            <div className="comparison-section">
              <div className="section-heading" style={{ marginTop: '24px' }}>
                <span className="section-label">Career Comparison</span>
                <h2>Compare {compareCareers.length} careers</h2>
              </div>
              <div className="comparison-grid">
                {compareCareers.map((career) => {
                  const metadata = careerMetadata[career] || { difficulty: 'N/A', timeToLearn: 'N/A', salary: 'N/A' }
                  const skills = careers[career] || []
                  const readiness = calculateReadiness(parsedSkills, skills)
                  return (
                    <div key={career} className="comparison-card">
                      <h4>{career}</h4>
                      <div className="comparison-stats">
                        <div className="comparison-stat">
                          <span>Readiness</span>
                          <strong>{readiness}%</strong>
                        </div>
                        <div className="comparison-stat">
                          <span>Difficulty</span>
                          <strong>{metadata.difficulty}</strong>
                        </div>
                        <div className="comparison-stat">
                          <span>Time to Learn</span>
                          <strong>{metadata.timeToLearn}</strong>
                        </div>
                        <div className="comparison-stat">
                          <span>Salary</span>
                          <strong>{metadata.salary}</strong>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </section>

        <section className="panel preview">
          <div className="section-heading">
            <span className="section-label">Output</span>
            <h2>Readiness snapshot</h2>
          </div>

          <article className="snapshot">
            <div className="badge-row">
              <span className="badge">{activeProfile.targetCareer}</span>
              <span className="badge">{selectedReadiness}% ready</span>
            </div>

            <h3>{activeProfile.name}'s future path</h3>
            <p>{activeProfile.goal}</p>

            <div className="result-grid">
              <div className="mini-card">
                <span>Matched skills</span>
                <strong>{matchedSkills.join(', ') || 'None yet'}</strong>
              </div>
              <div className="mini-card">
                <span>Missing skills</span>
                <strong>{missingSkills.join(', ') || 'None left'}</strong>
              </div>
              <div className="mini-card">
                <span>Best match</span>
                <strong>
                  {bestCareer?.career ?? 'N/A'} ({bestCareer?.readiness ?? 0}%)
                </strong>
              </div>
            </div>

            <div className="career-metadata">
              <div className="metadata-grid">
                <div className="metadata-item">
                  <span>Difficulty</span>
                  <strong>{selectedMetadata.difficulty}</strong>
                </div>
                <div className="metadata-item">
                  <span>Time to Learn</span>
                  <strong>{selectedMetadata.timeToLearn}</strong>
                </div>
                <div className="metadata-item">
                  <span>Salary Range</span>
                  <strong>{selectedMetadata.salary}</strong>
                </div>
              </div>
            </div>

            <SkillRecommendations missingSkills={missingSkills} learningResources={learningResources} />

            <div className="skills-radar">
              <div className="section-heading" style={{ marginBottom: '12px' }}>
                <span className="section-label">Skill Analysis</span>
                <h2>Your Skill Profile</h2>
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', overflowX: 'auto' }}>
                <RadarChart width={500} height={300} data={radarData}>
                  <PolarGrid stroke="rgba(255, 255, 255, 0.18)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#e6e9f0', fontSize: 13 }} />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: '#e6e9f0', fontSize: 12 }} />
                  <Radar name="Skills" dataKey="value" stroke="#7df6d5" fill="#7df6d5" fillOpacity={0.6} />
                  <Tooltip {...chartTooltipProps} cursor={{ stroke: 'rgba(182, 197, 255, 0.4)' }} />
                </RadarChart>
              </div>
            </div>

            <div className="roadmap">
              <div className="section-heading" style={{ marginBottom: '12px' }}>
                <span className="section-label">Six-month roadmap</span>
                <h2>Progression</h2>
              </div>

              <ul className="roadmap-list">
                {dynamicMonthProgression.map((item) => (
                  <li key={item.month} className="roadmap-item">
                    <div className="roadmap-item__top">
                      <span>{item.month}</span>
                      <strong>{item.readiness}%</strong>
                    </div>
                    <div className="roadmap-track">
                      <div className="roadmap-fill" style={{ width: `${item.readiness}%` }} />
                    </div>
                  </li>
                ))}
              </ul>

              <div style={{ display: 'flex', justifyContent: 'center', overflowX: 'auto' }}>
                <BarChart width={700} height={280} data={dynamicMonthProgression}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.12)" />
                  <XAxis dataKey="month" tick={{ fill: '#e6e9f0', fontSize: 12 }} stroke="rgba(255, 255, 255, 0.3)" />
                  <YAxis domain={[0, 100]} tick={{ fill: '#e6e9f0', fontSize: 12 }} stroke="rgba(255, 255, 255, 0.3)" />
                  <Tooltip {...chartTooltipProps} cursor={{ fill: 'rgba(182, 197, 255, 0.08)' }} />
                  <Bar dataKey="readiness" fill="#2563eb" radius={[8, 8, 0, 0]} />
                </BarChart>
              </div>
            </div>
          </article>
        </section>
      </main>
    </div>
  )
}