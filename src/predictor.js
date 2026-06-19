export function normalizeSkills(skillsInput) {
    const rawSkills = Array.isArray(skillsInput)
        ? skillsInput
        : String(skillsInput)
                .split(/[,\n;]/)
                .map((skill) => skill.trim())

    return [...new Set(rawSkills.map((skill) => skill.trim()).filter(Boolean).map((skill) => skill.toLowerCase()))]
}

export function calculateReadiness(userSkills, requiredSkills) {
    const normalizedUserSkills = normalizeSkills(userSkills)
    const normalizedRequiredSkills = normalizeSkills(requiredSkills)

    if (normalizedRequiredSkills.length === 0) {
        return 0
    }

    const matched = normalizedRequiredSkills.filter((skill) => normalizedUserSkills.includes(skill)).length

    return Math.round((matched / normalizedRequiredSkills.length) * 100)
}

export function findBestCareer(userSkills, careerMap) {
    return Object.entries(careerMap)
        .map(([career, requiredSkills]) => ({
            career,
            requiredSkills,
            readiness: calculateReadiness(userSkills, requiredSkills),
        }))
        .sort((left, right) => right.readiness - left.readiness)[0]
}
