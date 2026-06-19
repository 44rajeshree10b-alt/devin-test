const fallbackValues = {
  name: '',
  targetCareer: '',
  skills: '',
  goal: '',
}

const noop = () => {}

export default function InputForm({
  values = fallbackValues,
  careerOptions = [],
  onChange = noop,
  onSubmit = noop,
  onReset = noop,
  onExport = noop,
}) {
  return (
    <form className="form" onSubmit={onSubmit}>
      <label className="field">
        <span>Your name</span>
        <input
          type="text"
          name="name"
          value={values.name}
          onChange={(event) => onChange('name', event.target.value)}
          placeholder="Aarav"
        />
      </label>

      <label className="field">
        <span>Target career</span>
        <select
          name="targetCareer"
          value={values.targetCareer}
          onChange={(event) => onChange('targetCareer', event.target.value)}
        >
          {careerOptions.map((career) => (
            <option key={career} value={career}>
              {career}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        <span>Your current skills</span>
        <textarea
          name="skills"
          rows="4"
          value={values.skills}
          onChange={(event) => onChange('skills', event.target.value)}
          placeholder="HTML, CSS, JavaScript, React"
        />
      </label>

      <label className="field">
        <span>Future goal</span>
        <textarea
          name="goal"
          rows="3"
          value={values.goal}
          onChange={(event) => onChange('goal', event.target.value)}
          placeholder="Build a product people trust and love"
        />
      </label>

      <div className="actions">
        <button type="submit" className="primary">
          Predict Future
        </button>
        <button type="button" className="secondary" onClick={onReset}>
          Reset
        </button>
        <button type="button" className="secondary" onClick={onExport}>
          Export Plan
        </button>
      </div>
    </form>
  )
}
