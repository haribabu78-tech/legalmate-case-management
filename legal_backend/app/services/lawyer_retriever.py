def recommend_lawyers(filters, lawyers):
    scored = []

    for lawyer in lawyers:
        score = 0

        lawyer_areas = [a.strip().lower() for a in lawyer.practice_areas.split(",")]
        lawyer_languages = [l.strip().lower() for l in lawyer.languages.split(",")]

        # 1️⃣ PRIMARY FILTER: Case type
        if filters.case_type:
            if filters.case_type.lower() in lawyer_areas:
                score += 50        # High weight
            else:
                continue           # ❌ Exclude lawyer completely

        # 2️⃣ Secondary scoring
        if filters.city and filters.city.lower() == lawyer.city.lower():
            score += 15

        if filters.language and filters.language.lower() in lawyer_languages:
            score += 10

        if filters.wants_online and lawyer.available_online:
            score += 10

        if filters.wants_offline and lawyer.available_offline:
            score += 10

        if filters.min_experience and lawyer.years_of_experience >= filters.min_experience:
            score += 10

        if (
            filters.max_budget
            and lawyer.fee_min is not None
            and lawyer.fee_min <= filters.max_budget
        ):
            score += 5

        score += lawyer.avg_rating * 2

        scored.append((score, lawyer))

    scored.sort(key=lambda x: x[0], reverse=True)
    return [lawyer for score, lawyer in scored[:filters.limit]]
