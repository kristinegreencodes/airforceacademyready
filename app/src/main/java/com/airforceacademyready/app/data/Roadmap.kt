package com.airforceacademyready.app.data

import com.airforceacademyready.app.data.Category.ACADEMICS
import com.airforceacademyready.app.data.Category.ADMISSIONS
import com.airforceacademyready.app.data.Category.AVIATION
import com.airforceacademyready.app.data.Category.CHARACTER
import com.airforceacademyready.app.data.Category.FITNESS
import com.airforceacademyready.app.data.Category.HEALTH
import com.airforceacademyready.app.data.Category.LEADERSHIP

/** One checklist target. [id] is saved on the device, so never change an existing id. */
data class Milestone(
    val id: String,
    val grade: Int,
    val category: Category,
    val title: String,
    val detail: String,
)

/** One school year of the roadmap. */
data class Phase(
    val grade: Int,
    val name: String,
    val focus: String,
    val milestones: List<Milestone>,
)

/**
 * The roadmap from 6th grade to reporting for Basic Cadet Training, in the order
 * the targets should be worked on. "Next target" is always the first unchecked
 * item in this order.
 */
object Roadmap {

    val phases: List<Phase> = listOf(
        phase(6, "Build the Foundation", "Strong habits now make everything later easier: grades, daily activity, reading, and character.") {
            item("acad_routine", ACADEMICS, "Build a nightly study routine",
                "Same time, same place, phone away. 30–45 minutes of homework or review every school night makes A's and B's the normal standard.")
            item("acad_math", ACADEMICS, "Master 6th-grade math",
                "Ratios, fractions, decimals, negative numbers, and early equations. Solid math now opens the door to Algebra 1 in 8th grade, the path to Calculus by 12th.")
            item("acad_read", ACADEMICS, "Read 20+ minutes every day",
                "Reading builds the vocabulary and writing skills that show up on the SAT/ACT and in application essays. Try aviation, space, and military history books.")
            item("acad_advanced", ACADEMICS, "Ask about advanced math for 7th grade",
                "Meet with the math teacher or school counselor about the accelerated math track and what grades or scores are needed to qualify.")
            item("fit_active", FITNESS, "Be active 60 minutes a day",
                "Bike, run, swim, play outside. Kids need about an hour of activity every day. Make it a habit, not a chore.")
            item("fit_sport", FITNESS, "Join a team sport",
                "Soccer, basketball, swimming, wrestling, cross-country, lacrosse… The Academy values multi-year athletes, and team sports build leadership early.")
            item("fit_form", FITNESS, "Learn perfect push-up and sit-up form",
                "Quality first: straight body and full range of motion. Suggested goal: 15 push-ups and 25 sit-ups with good form.")
            item("fit_pullup", FITNESS, "Do your first pull-up",
                "Pull-ups are a Candidate Fitness Assessment (CFA) event. Practice dead hangs, flexed-arm hangs, and slow negatives on a doorway bar. Suggested goal: 1–3 pull-ups.")
            item("fit_mile", FITNESS, "Run a full mile without stopping",
                "The CFA ends with a 1-mile run. Suggested goal: finish a mile in under 10:00.")
            item("fit_swim", FITNESS, "Learn to swim confidently",
                "Cadets take swimming and water-survival classes. Suggested goal: swim 100 yards (4 pool lengths) without stopping.")
            item("lead_org", LEADERSHIP, "Join a youth organization",
                "Scouting America (Scouts BSA), 4-H, a faith youth group, or a school club. Years of membership with growing responsibility look great later, and Eagle Scout is highly respected.")
            item("lead_cap", LEADERSHIP, "Plan for Civil Air Patrol",
                "CAP is the official U.S. Air Force Auxiliary. Cadets can join at age 12, and some school-based squadrons accept 6th graders younger than 12. Find a local squadron and visit a meeting.")
            item("char_values", CHARACTER, "Learn the Air Force Core Values",
                "Integrity First. Service Before Self. Excellence In All We Do. Talk about what each one looks like at home, at school, and on the team.")
            item("char_honor", CHARACTER, "Learn the Cadet Honor Code",
                "\"We will not lie, steal, or cheat, nor tolerate among us anyone who does.\" Start living it now: honesty even when no one is watching.")
            item("char_volunteer", CHARACTER, "Start volunteering and keep a log",
                "Food drives, park cleanups, faith or school events. Record the date, place, and hours. You'll want this list for applications.")
            item("av_museum", AVIATION, "Visit an air museum or air show",
                "Spark the passion! The National Museum of the U.S. Air Force in Dayton, Ohio, is free, and many local airports host air shows and open houses.")
            item("av_forces", AVIATION, "Learn the four forces of flight",
                "Lift, weight, thrust, and drag. Build and fly paper airplanes, gliders, or a model rocket and test what changes.")
            item("health_checkup", HEALTH, "Annual checkup and eye exam",
                "Start a folder of medical, vision, and dental records. The Academy's medical review (DoDMERB) will later ask about medical history.")
            item("health_sleep", HEALTH, "Sleep 9–12 hours a night",
                "That's the recommendation for ages 6–12. Sleep fuels growth, grades, and athletic performance. Screens off an hour before bed.")
            item("adm_explore", ADMISSIONS, "Explore the Air Force Academy together",
                "Browse academyadmissions.com and watch cadet-life videos. Learn what cadets study, how they train, and what careers follow: pilot, space, cyber, engineering, and more.")
            item("adm_folder", ADMISSIONS, "Start a \"brag folder\"",
                "Save report cards, awards, certificates, sports stats, and service hours every year. In 11th and 12th grade it becomes the résumé and application.")
        },

        phase(7, "Explore & Grow", "Push a little harder in math, try new activities, and take on first leadership roles.") {
            item("acad_math", ACADEMICS, "Take advanced math (Pre-Algebra or higher)",
                "Staying on the accelerated track means Algebra 1 in 8th grade and Calculus by senior year, a big plus for a STEM-focused academy.")
            item("acad_grades", ACADEMICS, "Make the honor roll",
                "Keep A's and B's in every class. If a grade slips, get help early: talk to the teacher or find a tutor.")
            item("acad_writing", ACADEMICS, "Practice writing every week",
                "Essays, journals, book reports, or a writing contest. Clear writing matters for essays and nomination applications.")
            item("acad_language", ACADEMICS, "Start a foreign language if offered",
                "Plan on at least 2 years of the same foreign language. Starting early makes high school levels easier.")
            item("fit_cfa", FITNESS, "Learn the 6 CFA events",
                "Basketball throw (from kneeling), pull-ups, 40-yard shuttle run, sit-ups (2 min), push-ups (2 min), and 1-mile run. Try each one and record starting scores.")
            item("fit_goals", FITNESS, "Hit 7th-grade fitness goals",
                "Suggested: 3–5 pull-ups, 25 push-ups, 40 sit-ups in 2 minutes, and a mile under 9:00.")
            item("fit_sport", FITNESS, "Play a school or club sport all season",
                "Commit for a full season and finish strong. Try a second sport in a different season to stay fit year-round.")
            item("fit_swim", FITNESS, "Swim 200 yards nonstop",
                "Build endurance in the water with any stroke. Consider swim lessons or a summer swim team.")
            item("lead_role", LEADERSHIP, "Take a first leadership role",
                "Patrol leader, team co-captain, club officer, or group-project lead. Leading peers is a skill the Academy looks for.")
            item("lead_cap", LEADERSHIP, "Join Civil Air Patrol (age 12+)",
                "CAP cadets learn leadership, aerospace, fitness, and character, wear the uniform, earn promotions, and get free orientation flights.")
            item("char_digital", CHARACTER, "Practice smart digital citizenship",
                "Keep online accounts clean and kind. Assume anything posted could someday be seen by nomination boards and admissions staff.")
            item("char_service", CHARACTER, "Volunteer 15+ hours this year",
                "Find a cause you care about and stick with it. Consistency matters more than one-time events.")
            item("av_youngeagles", AVIATION, "Take a free Young Eagles flight",
                "EAA Young Eagles offers free introductory airplane rides with volunteer pilots for kids ages 8–17. Look for an event at a local airport.")
            item("av_stem", AVIATION, "Join a STEM team or club",
                "Robotics (FIRST LEGO League or FIRST Tech Challenge), MATHCOUNTS, Science Olympiad, rocketry, or a coding club.")
            item("av_sim", AVIATION, "Try a flight simulator",
                "Learn how cockpit instruments work and practice takeoffs and landings on a home flight simulator.")
            item("health_checkup", HEALTH, "Annual checkup, dental and eye exam",
                "Add the results to the medical folder and track vision changes over time.")
            item("health_eyes", HEALTH, "Protect your eyes",
                "Take screen breaks (every 20 minutes, look 20 feet away for 20 seconds) and wear eye protection in sports. Ask the eye doctor before any vision treatment such as ortho-k lenses or surgery, since some affect military medical qualification.")
            item("adm_careers", ADMISSIONS, "Research careers after the Academy",
                "Graduates serve as Air Force or Space Force officers: pilots, engineers, cyber, intelligence, space operations, and more. Which ones sound exciting?")
            item("adm_folder", ADMISSIONS, "Update the brag folder",
                "Add this year's report cards, awards, fitness scores, and volunteer hours.")
        },

        phase(8, "Prepare for High School", "Finish Algebra 1, plan a rigorous four-year schedule, and keep a clean record.") {
            item("acad_algebra", ACADEMICS, "Complete Algebra 1 with an A or B",
                "Algebra 1 in 8th, then Geometry (9th), Algebra 2 (10th), Pre-Calculus (11th), and Calculus (12th). This is the ideal academy math path.")
            item("acad_plan", ACADEMICS, "Map out a 4-year high school plan",
                "With the counselor, plan 4 years of English, 4 years of math (through calculus), 4 years of lab science (biology, chemistry, physics), 3+ years of social studies, 2+ years of a foreign language, and computer science. Choose honors/AP where you can succeed.")
            item("acad_credit", ACADEMICS, "Earn high school credit if offered",
                "Some middle schools offer Algebra 1, a foreign language, or science for high school credit, which frees space for advanced classes later.")
            item("acad_psat", ACADEMICS, "Try the PSAT 8/9",
                "A low-pressure practice test many schools offer in 8th or 9th grade. It shows strengths and areas to work on before the SAT.")
            item("fit_cfa", FITNESS, "Take a full practice CFA",
                "Do all 6 events in order with short rests and record the scores. Repeat the test every year to measure progress.")
            item("fit_goals", FITNESS, "Hit 8th-grade fitness goals",
                "Suggested: 5–7 pull-ups, 35 push-ups, 50 sit-ups in 2 minutes, and a mile under 8:00.")
            item("fit_strength", FITNESS, "Start safe strength training",
                "Bodyweight exercises and light, coached weight training with good form. Add core work and mobility to prevent injuries.")
            item("fit_hs_sport", FITNESS, "Pick your high school sport(s)",
                "Choose 1–2 sports to pursue toward varsity. Join summer camps or conditioning before freshman year.")
            item("lead_office", LEADERSHIP, "Run for student council or a club office",
                "Win or lose, campaigning and serving builds confidence and shows initiative.")
            item("lead_rank", LEADERSHIP, "Advance in Scouts or Civil Air Patrol",
                "Earn the next rank or promotion and take on a junior leadership job in the troop or squadron.")
            item("char_clean", CHARACTER, "Commit to a clean record",
                "No vaping, alcohol, or drugs (including marijuana): drug use can disqualify a candidate. Stay out of trouble at school and online.")
            item("char_service", CHARACTER, "Volunteer 25+ hours this year",
                "Keep logging hours. Look for chances to help organize, not just attend.")
            item("av_orientation", AVIATION, "Fly an orientation or discovery flight",
                "CAP cadets get free powered and glider orientation flights. Or ask a local flight school about a discovery flight.")
            item("av_fair", AVIATION, "Enter a science fair or STEM competition",
                "Projects on aerodynamics, rockets, drones, or space are great fits.")
            item("health_checkup", HEALTH, "Annual physical, dental and eye exam",
                "Many schools require a sports physical. Ask for a copy for the medical folder.")
            item("health_injury", HEALTH, "Build an injury-prevention routine",
                "Warm up, stretch, take rest days, and report pain early. Serious injuries and surgeries will need documentation later.")
            item("adm_eligibility", ADMISSIONS, "Learn the eligibility rules",
                "U.S. citizen; at least 17 and not yet 23 on July 1 of the year you enter; unmarried with no dependents; and a nomination, most often from your U.S. Representative or Senators.")
            item("adm_camps", ADMISSIONS, "Look into summer programs",
                "Aviation, STEM, leadership, and sports camps, or a Civil Air Patrol summer encampment. Summer activities add depth to the story.")
        },

        phase(9, "Launch High School Strong", "Every grade from here on appears on the transcript the Academy reviews.") {
            item("acad_gpa", ACADEMICS, "Start high school with a strong GPA",
                "Freshman grades count. Aim for mostly A's in the most challenging classes you can handle.")
            item("acad_geometry", ACADEMICS, "Take Geometry (or higher)",
                "Stay on the path to Calculus by senior year.")
            item("acad_biology", ACADEMICS, "Take a lab science (Biology)",
                "Plan for four years of lab science, including chemistry and physics.")
            item("acad_language", ACADEMICS, "Foreign language: year 1 (or 2)",
                "Aim for at least 2 years of the same language.")
            item("acad_cs", ACADEMICS, "Take computer science or a coding class",
                "Recommended for academy candidates, and useful for cyber, engineering, and space careers.")
            item("fit_team", FITNESS, "Make a JV or varsity team",
                "Show up, work hard, and earn the coach's trust. Coaches can write strong recommendations later.")
            item("fit_goals", FITNESS, "Hit 9th-grade CFA goals",
                "Suggested: 8+ pull-ups, 40+ push-ups, 60+ sit-ups in 2 minutes, and a mile under 7:30.")
            item("fit_offseason", FITNESS, "Train in the off-season",
                "Running, strength, and conditioning between seasons. Fitness is a year-round job.")
            item("lead_program", LEADERSHIP, "Join JROTC, CAP, or continue in Scouts",
                "Pick the program that fits and commit for all four years. Steady growth in responsibility is what stands out.")
            item("lead_clubs", LEADERSHIP, "Join 1–2 clubs you care about",
                "Depth beats a long list. Choose activities where you can become a leader by 11th grade.")
            item("lead_goal", LEADERSHIP, "Set a big leadership goal",
                "Eagle Scout, CAP's Billy Mitchell Award, team captain, or class officer. Write down the steps to get there.")
            item("char_teachers", CHARACTER, "Build strong relationships with teachers",
                "Teacher evaluations are part of the senior-year application. Participate, ask questions, and be someone teachers trust.")
            item("char_service", CHARACTER, "Volunteer consistently",
                "A steady commitment to one or two causes says more than scattered events.")
            item("av_ground", AVIATION, "Study basic aeronautics",
                "The FAA's free Pilot's Handbook of Aeronautical Knowledge explains weather, navigation, and how airplanes fly.")
            item("health_checkup", HEALTH, "Annual physical and eye exam",
                "Keep copies. Note any prescriptions, allergies, or conditions with dates.")
            item("health_nutrition", HEALTH, "Fuel like an athlete",
                "Protein at every meal, fruits and vegetables, whole grains, and lots of water. Limit energy drinks and junk food.")
            item("adm_resume", ADMISSIONS, "Start an activities résumé",
                "List activities, leadership roles, awards, hours, and dates. Update it every semester.")
            item("adm_academyday", ADMISSIONS, "Attend a Service Academy Day or Night",
                "Many congressional offices host academy information nights. Meet admissions officers, cadets, and staff from your Representative's and Senators' offices.")
        },

        phase(10, "Lead & Compete", "Take on bigger roles, push academics, and connect with Academy admissions.") {
            item("acad_courses", ACADEMICS, "Take Algebra 2 and Chemistry",
                "Stay on the rigorous track. Honors or AP versions are even better if you can earn strong grades.")
            item("acad_ap", ACADEMICS, "Take your first AP or honors classes",
                "Course rigor matters. Challenge yourself where you can succeed.")
            item("acad_psat", ACADEMICS, "Take the PSAT for practice",
                "A practice run for the 11th-grade PSAT/NMSQT and the SAT. Use the score report to target weak areas.")
            item("acad_language", ACADEMICS, "Complete 2 years of a foreign language",
                "Continue to a third year if the schedule allows.")
            item("fit_varsity", FITNESS, "Earn a varsity spot or letter",
                "Varsity athletics are one of the strongest activities on an academy application.")
            item("fit_goals", FITNESS, "Hit 10th-grade CFA goals",
                "Suggested: 10+ pull-ups, 50+ push-ups, 70+ sit-ups in 2 minutes, and a mile under 7:00. Keep improving the basketball throw and shuttle run.")
            item("lead_position", LEADERSHIP, "Hold a real leadership position",
                "Team captain, club president, patrol leader, CAP cadet NCO, or class officer. Titles count, and impact counts more.")
            item("lead_job", LEADERSHIP, "Get a part-time job or big responsibility",
                "A job, caring for family, or running a small business shows maturity and time management.")
            item("char_project", CHARACTER, "Lead a service project",
                "Plan and lead a project that helps the community. An Eagle Scout project counts!")
            item("av_summer", AVIATION, "Do an aviation or STEM summer program",
                "Engineering camps, aviation camps, Civil Air Patrol national activities, or a research program.")
            item("av_flight", AVIATION, "Consider flight lessons (optional)",
                "Flying experience isn't required, but a discovery flight or ground school shows real interest.")
            item("health_checkup", HEALTH, "Annual physical and eye exam",
                "Keep the medical folder up to date.")
            item("health_standards", HEALTH, "Learn the military medical standards",
                "Every candidate takes a DoDMERB medical exam. Some conditions (such as asthma, certain allergies, or ADHD medication) may need a waiver. Talk with your doctor and keep good records.")
            item("adm_alo", ADMISSIONS, "Connect with your Admissions Liaison Officer",
                "Find your local ALO on academyadmissions.com. ALOs mentor candidates and conduct the admissions interview.")
            item("adm_nominations", ADMISSIONS, "Research your nomination sources",
                "Look up your U.S. Representative's and both Senators' academy nomination pages: requirements, deadlines, and interviews.")
            item("adm_visit", ADMISSIONS, "Visit the Academy",
                "Tour the Colorado Springs campus, including the Visitor Center and Cadet Chapel, or take a virtual tour.")
        },

        phase(11, "Apply & Prove It", "The most important year: test scores, Summer Seminar, the questionnaire, and nominations.") {
            item("acad_courses", ACADEMICS, "Take Pre-Calculus and Physics",
                "Junior-year grades are some of the most important on the transcript.")
            item("acad_psat", ACADEMICS, "Take the PSAT/NMSQT in October",
                "Junior-year PSAT scores are the ones that count for National Merit recognition.")
            item("acad_sat", ACADEMICS, "Take the SAT or ACT",
                "Take it in the spring, then retake to improve; the Academy uses the highest scores. Recent admitted classes have commonly scored roughly 1240–1440 on the SAT, but check the latest class profile.")
            item("acad_gpa", ACADEMICS, "Keep your GPA climbing",
                "A strong upward trend matters. Ask for help early in any tough class.")
            item("fit_goals", FITNESS, "Reach competitive CFA scores",
                "Suggested: 12+ pull-ups, 60+ push-ups, 80+ sit-ups in 2 minutes, and a mile under 6:30. Practice the full test monthly.")
            item("fit_captain", FITNESS, "Lead on your team",
                "Aim to be named captain or a team leader for senior year.")
            item("lead_top", LEADERSHIP, "Hold a top leadership role",
                "President, captain, cadet commander, senior patrol leader, or editor. Be ready to explain what you led and what changed.")
            item("lead_boysstate", LEADERSHIP, "Apply for Boys State",
                "American Legion Boys State is a week-long leadership and government program the summer before senior year. Schools usually select juniors in the spring.")
            item("char_record", CHARACTER, "Keep a spotless record",
                "School discipline, online posts, and any legal trouble are part of the character review. Stay honest and stay clean.")
            item("av_advanced", AVIATION, "Take AP Physics, AP Computer Science, or engineering",
                "Advanced STEM courses prepare you for the Academy's core curriculum, which every cadet takes regardless of major.")
            item("health_records", HEALTH, "Get a pre-application checkup",
                "Gather medical, vision, and dental records so you're ready when DoDMERB schedules the exam.")
            item("adm_seminar", ADMISSIONS, "Apply for Summer Seminar",
                "A week at the Academy the summer before senior year. The application typically opens in the winter of junior year and spots are competitive, so apply early!")
            item("adm_pcq", ADMISSIONS, "Submit the Pre-Candidate Questionnaire (opens March 1)",
                "Complete it at academyadmissions.com as soon as it opens. Qualified applicants are invited to become official candidates and start the full application.")
            item("adm_nominate", ADMISSIONS, "Apply for nominations",
                "Apply to every source you're eligible for: your U.S. Representative, both Senators, and the Vice President. Each office sets its own deadline, often early fall of senior year.")
            item("adm_teachers", ADMISSIONS, "Ask teachers for evaluations",
                "Before summer, ask the math, English, and science teachers who know you best.")
            item("adm_essays", ADMISSIONS, "Draft essays over the summer",
                "Write about leadership, character, and why you want to serve. Get feedback and revise.")
            item("adm_seminar_attend", ADMISSIONS, "Attend Summer Seminar (if selected)",
                "Experience cadet life, meet admissions staff, and confirm this is the right path.")
        },

        phase(12, "Final Approach", "Finish the application, pass the fitness and medical exams, earn a nomination, and accept the appointment.") {
            item("adm_application", ADMISSIONS, "Complete the full candidate application early",
                "Essays, transcript, test scores, activities, and teacher evaluations. Finish early so the file is complete well before deadlines.")
            item("adm_interview", ADMISSIONS, "Interview with your Admissions Liaison Officer",
                "Be ready to talk about leadership, character, motivation, and why the Academy.")
            item("fit_cfa", FITNESS, "Take and pass the official CFA",
                "Given by a qualified PE teacher, coach, or officer. Submit the scores as instructed in the candidate portal.")
            item("health_dodmerb", HEALTH, "Complete the DoDMERB medical exam",
                "Schedule it promptly when notified, and answer any requests for more medical information quickly.")
            item("adm_nom_interview", ADMISSIONS, "Complete nomination interviews",
                "Congressional offices usually interview in the fall and announce nominations around winter.")
            item("acad_sat", ACADEMICS, "Retake the SAT/ACT if needed",
                "Fall test dates can still raise scores before the deadline.")
            item("acad_finish", ACADEMICS, "Take Calculus and finish senior year strong",
                "An appointment depends on completing high school successfully. No senior slump!")
            item("lead_senior", LEADERSHIP, "Lead in your senior roles",
                "Finish strong as a captain, officer, or leader. Major new achievements can be shared with admissions.")
            item("adm_deadline", ADMISSIONS, "Submit everything by the deadline",
                "The questionnaire closes December 31 of senior year, and every application item must be in by the Academy's posted deadline. Check academyadmissions.com.")
            item("adm_backup", ADMISSIONS, "Prepare backup plans",
                "Apply for an Air Force ROTC scholarship and to other colleges. Some candidates are offered the Academy Preparatory School, and some earn an appointment by reapplying the next year.")
            item("adm_appointment", ADMISSIONS, "Receive and accept the appointment!",
                "Offers of appointment usually go out from winter through spring. Accept by the deadline, and celebrate!")
            item("fit_bct", FITNESS, "Get in shape for Basic Cadet Training",
                "Run, ruck, and keep up push-ups, pull-ups, and sit-ups. The Academy sits above 7,000 feet, so arrive in your best shape.")
            item("char_prepare", CHARACTER, "Prepare for cadet life",
                "Memorize the Honor Code and Core Values, practice keeping a neat room and uniform, and arrive ready to be part of a team.")
            item("adm_report", ADMISSIONS, "Report for Basic Cadet Training",
                "In-processing day is in late June after graduation. Welcome to the Air Force Academy, Cadet!")
        },
    )

    val all: List<Milestone> = phases.flatMap { it.milestones }

    private val byId: Map<String, Milestone> = all.associateBy { it.id }

    fun milestone(id: String): Milestone? = byId[id]

    fun phase(grade: Int): Phase = phases.first { it.grade == grade }

    fun inCategory(category: Category): List<Milestone> = all.filter { it.category == category }

    const val FIRST_GRADE = 6
    const val LAST_GRADE = 12
}

private class PhaseBuilder(private val grade: Int) {
    val items = mutableListOf<Milestone>()

    fun item(id: String, category: Category, title: String, detail: String) {
        items += Milestone("g${grade}_$id", grade, category, title, detail)
    }
}

private fun phase(grade: Int, name: String, focus: String, block: PhaseBuilder.() -> Unit): Phase =
    Phase(grade, name, focus, PhaseBuilder(grade).apply(block).items.toList())
