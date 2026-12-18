package com.airforceacademyready.app.data

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.MenuBook
import androidx.compose.material.icons.filled.EditNote
import androidx.compose.material.icons.filled.LaptopChromebook
import androidx.compose.material.icons.filled.Language
import androidx.compose.material.icons.filled.PlayCircle
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import com.airforceacademyready.app.data.Category.ACADEMICS
import com.airforceacademyready.app.data.Category.ADMISSIONS
import com.airforceacademyready.app.data.Category.AVIATION
import com.airforceacademyready.app.data.Category.CHARACTER
import com.airforceacademyready.app.data.Category.FITNESS
import com.airforceacademyready.app.data.Category.HEALTH
import com.airforceacademyready.app.data.Category.LEADERSHIP
import java.net.URLEncoder

enum class ResourceType(val label: String, val plural: String, val icon: ImageVector, val tint: Color) {
    VIDEO("Video", "Videos", Icons.Filled.PlayCircle, Color(0xFFC62828)),
    COURSE("Free course", "Courses", Icons.Filled.LaptopChromebook, Color(0xFF1558B0)),
    BOOK("Book", "Books", Icons.AutoMirrored.Filled.MenuBook, Color(0xFF6A1B9A)),
    PRACTICE("Practice", "Practice", Icons.Filled.EditNote, Color(0xFF00695C)),
    WEBSITE("Website", "Websites", Icons.Filled.Language, Color(0xFF455A64)),
}

/** A video, book, course, or website a parent can use to teach and train. */
data class Resource(
    val id: String,
    val title: String,
    val type: ResourceType,
    val category: Category,
    val url: String,
    val note: String,
    val grades: String? = null,
    val forParents: Boolean = false,
)

/**
 * Learning materials. Video topics open a YouTube search, so the newest videos
 * show up and nothing breaks when a single video is taken down. Books open an
 * Open Library search, where many can be borrowed free, and the same title can
 * be found at any public library.
 */
object Library {

    val all: List<Resource> = listOf(
        // Academics
        Resource("khan_6", "Khan Academy: 6th Grade Math", ResourceType.COURSE, ACADEMICS,
            "https://www.khanacademy.org/math/cc-sixth-grade-math",
            "Free videos and practice on ratios, fractions, negative numbers, and early equations.", "Grade 6"),
        Resource("khan_math", "Khan Academy: All Math Courses", ResourceType.COURSE, ACADEMICS,
            "https://www.khanacademy.org/math",
            "Free courses from 7th grade math through Algebra, Geometry, Precalculus, and Calculus. Pick the one that matches the class.", "Grades 6–12"),
        Resource("khan_alg1", "Khan Academy: Algebra 1", ResourceType.COURSE, ACADEMICS,
            "https://www.khanacademy.org/math/algebra",
            "The key class for staying on the path to Calculus by senior year.", "Grades 8–9"),
        Resource("khan_sat", "Khan Academy: Official SAT Prep", ResourceType.COURSE, ACADEMICS,
            "https://www.khanacademy.org/sat",
            "Free official digital SAT prep, made with College Board.", "Grades 10–12"),
        Resource("sat_practice", "Official SAT & PSAT practice tests", ResourceType.PRACTICE, ACADEMICS,
            "https://satsuite.collegeboard.org/practice/practice-tests",
            "Free full-length practice tests from College Board in the Bluebook app, plus paper versions.", "Grades 8–12"),
        Resource("yt_mathantics", "Math Antics videos", ResourceType.VIDEO, ACADEMICS,
            yt("Math Antics"),
            "Clear, kid-friendly lessons on fractions, decimals, percents, and pre-algebra.", "Grades 5–8"),
        Resource("yt_crashcourse", "Crash Course videos", ResourceType.VIDEO, ACADEMICS,
            yt("Crash Course biology chemistry physics"),
            "Fast-paced video courses in biology, chemistry, physics, history, and more.", "Grades 8–12"),
        Resource("aops_prealgebra", "Prealgebra (Art of Problem Solving)", ResourceType.BOOK, ACADEMICS,
            book("Art of Problem Solving Prealgebra Rusczyk"),
            "A challenging problem-solving book for strong math students who want to go deeper.", "Grades 6–8"),
        Resource("spectrum_math", "Spectrum Math workbooks", ResourceType.BOOK, ACADEMICS,
            book("Spectrum Math Grade 6"),
            "Inexpensive daily-practice workbooks by grade, good for summer review.", "Grades 6–8"),
        Resource("commonlit", "CommonLit reading practice", ResourceType.PRACTICE, ACADEMICS,
            "https://www.commonlit.org",
            "Free reading passages with comprehension questions for grades 3–12."),
        Resource("duolingo", "Duolingo", ResourceType.COURSE, ACADEMICS,
            "https://www.duolingo.com",
            "Free daily foreign-language practice to support school language classes."),
        Resource("code_org", "Code.org", ResourceType.COURSE, ACADEMICS,
            "https://code.org",
            "Free beginner coding courses and games.", "Grades 6–10"),

        // Fitness
        Resource("cfa_official", "Academy physical requirements & CFA", ResourceType.WEBSITE, FITNESS,
            "https://www.academyadmissions.com/requirements/physical/",
            "The Academy's official page on the Candidate Fitness Assessment and fitness expectations."),
        Resource("yt_cfa", "How to do the 6 CFA events", ResourceType.VIDEO, FITNESS,
            yt("Candidate Fitness Assessment CFA events how to"),
            "Demonstrations of the basketball throw, pull-ups, shuttle run, sit-ups, push-ups, and mile run."),
        Resource("yt_pullup", "Pull-up progression for beginners", ResourceType.VIDEO, FITNESS,
            yt("pull up progression for beginners kids"),
            "Dead hangs, negatives, and assisted pull-ups to earn the first one."),
        Resource("yt_pushup", "Perfect push-up form", ResourceType.VIDEO, FITNESS,
            yt("how to do a proper push up for kids"),
            "Straight body, full range of motion, and how to build up reps."),
        Resource("yt_running", "Mile-run training tips", ResourceType.VIDEO, FITNESS,
            yt("mile run training tips for kids running form"),
            "Running form, pacing, and simple plans to get faster."),
        Resource("yt_swim", "Learn to swim freestyle", ResourceType.VIDEO, FITNESS,
            yt("how to swim freestyle for beginners"),
            "Breathing, kicking, and stroke basics for confident swimming."),
        Resource("strength_book", "Strength Training for Young Athletes", ResourceType.BOOK, FITNESS,
            book("Strength Training for Young Athletes Kraemer Fleck"),
            "A coach-approved guide to safe strength training for kids and teens.", forParents = true),

        // Leadership
        Resource("cap_join", "Civil Air Patrol: how to join as a cadet", ResourceType.WEBSITE, LEADERSHIP,
            "https://www.gocivilairpatrol.com/join/youth-in-cadet-program/how-to-join---cadet",
            "Steps to visit a squadron and join the U.S. Air Force Auxiliary's cadet program.", "Ages 12–18"),
        Resource("cap_faq", "Civil Air Patrol cadet FAQs", ResourceType.WEBSITE, LEADERSHIP,
            "https://www.gocivilairpatrol.com/join/youth-in-cadet-program/cadet-faqs",
            "Ages, costs, uniforms, meetings, and what cadets do."),
        Resource("yt_cap", "Civil Air Patrol cadet life", ResourceType.VIDEO, LEADERSHIP,
            yt("Civil Air Patrol cadet program"),
            "See what cadet meetings, encampments, and orientation flights look like."),
        Resource("scouting", "Scouting America (Scouts BSA)", ResourceType.WEBSITE, LEADERSHIP,
            "https://www.scouting.org",
            "Find a troop near you. The path to Eagle Scout starts here."),
        Resource("boys_state", "American Legion Boys State", ResourceType.WEBSITE, LEADERSHIP,
            "https://www.legion.org/get-involved/youth-programs/boys-state-boys-nation",
            "A week-long leadership and government program for high school juniors.", "Grade 11"),
        Resource("seven_habits", "The 7 Habits of Highly Effective Teens", ResourceType.BOOK, LEADERSHIP,
            book("The 7 Habits of Highly Effective Teens Sean Covey"),
            "Goal-setting, responsibility, and leadership skills written for teens.", "Grades 6–12"),
        Resource("leader_in_me", "The Leader in Me", ResourceType.BOOK, LEADERSHIP,
            book("The Leader in Me Stephen Covey"),
            "How schools and families teach leadership habits to kids.", forParents = true),

        // Character
        Resource("honor_handbook", "Cadet Honor Code handbook (official PDF)", ResourceType.WEBSITE, CHARACTER,
            "https://www.usafa.edu/app/uploads/AFCW-Honor-Code-Handbook-27-Apr-22.pdf",
            "The Academy's own guide to the Honor Code. Read it and talk it over together.", forParents = true),
        Resource("yt_core_values", "Air Force Core Values explained", ResourceType.VIDEO, CHARACTER,
            yt("Air Force core values integrity first service before self excellence"),
            "What Integrity First, Service Before Self, and Excellence In All We Do mean in practice."),
        Resource("make_your_bed", "Make Your Bed", ResourceType.BOOK, CHARACTER,
            book("Make Your Bed William McRaven"),
            "Short life lessons on discipline and perseverance from a retired Navy admiral.", "Grades 7+"),
        Resource("unbroken_ya", "Unbroken (Young Adult Adaptation)", ResourceType.BOOK, CHARACTER,
            book("Unbroken young adult adaptation Hillenbrand"),
            "The true story of WWII airman Louis Zamperini's courage and resilience.", "Grades 7+"),
        Resource("boys_in_boat", "The Boys in the Boat (Young Readers)", ResourceType.BOOK, CHARACTER,
            book("The Boys in the Boat young readers adaptation"),
            "Teamwork and grit from the 1936 U.S. Olympic rowing team.", "Grades 6+"),
        Resource("mindset", "Mindset", ResourceType.BOOK, CHARACTER,
            book("Mindset Carol Dweck"),
            "How a growth mindset helps kids keep improving after setbacks.", forParents = true),
        Resource("grit", "Grit", ResourceType.BOOK, CHARACTER,
            book("Grit Angela Duckworth"),
            "Research on perseverance, including a study of West Point cadets.", forParents = true),
        Resource("common_sense", "Common Sense Media", ResourceType.WEBSITE, CHARACTER,
            "https://www.commonsensemedia.org",
            "Parent guides on social media, screen time, and staying safe online.", forParents = true),
        Resource("volunteer_match", "VolunteerMatch", ResourceType.WEBSITE, CHARACTER,
            "https://www.volunteermatch.org",
            "Search for volunteer opportunities near you."),

        // Aviation & STEM
        Resource("nasa_forces_lesson", "NASA: Four Forces lesson (grades 5–8)", ResourceType.PRACTICE, AVIATION,
            "https://www.nasa.gov/wp-content/uploads/2020/06/four_forces_5_8.pdf",
            "A free NASA lesson with hands-on activities about lift, weight, thrust, and drag.", "Grades 5–8"),
        Resource("nasa_four_forces", "NASA STEM: Four Forces of Flight", ResourceType.WEBSITE, AVIATION,
            "https://www.nasa.gov/stem-content/four-forces-of-flight/",
            "NASA's classroom page on the forces that make flight possible."),
        Resource("nasa_bga", "NASA Beginner's Guide to Aeronautics", ResourceType.COURSE, AVIATION,
            "https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/bga-site-map/",
            "Illustrated NASA explanations of how airplanes, gliders, and rockets fly.", "Grades 6–12"),
        Resource("faa_phak", "Pilot's Handbook of Aeronautical Knowledge (free)", ResourceType.BOOK, AVIATION,
            "https://www.faa.gov/regulations_policies/handbooks_manuals/aviation",
            "The FAA's free textbook for student pilots. Find it on the FAA handbooks page.", "Grades 9–12"),
        Resource("young_eagles", "EAA Young Eagles: free flights", ResourceType.WEBSITE, AVIATION,
            "https://www.eaa.org/eaa/youth/free-ye-flights",
            "Free 15–20 minute airplane rides with volunteer pilots.", "Ages 8–17"),
        Resource("af_museum", "National Museum of the U.S. Air Force", ResourceType.WEBSITE, AVIATION,
            "https://www.nationalmuseum.af.mil",
            "Free museum in Dayton, Ohio, with online virtual tours."),
        Resource("air_space", "Smithsonian National Air and Space Museum", ResourceType.WEBSITE, AVIATION,
            "https://airandspace.si.edu",
            "Explore aircraft, spacecraft, and online learning activities."),
        Resource("first_robotics", "FIRST Robotics", ResourceType.WEBSITE, AVIATION,
            "https://www.firstinspires.org",
            "FIRST LEGO League and FIRST Tech Challenge robotics teams for kids and teens."),
        Resource("yt_flight", "How do airplanes fly?", ResourceType.VIDEO, AVIATION,
            yt("how do airplanes fly explained for kids"),
            "Animated explanations of lift and the four forces of flight."),
        Resource("yt_sim", "Flight simulator basics", ResourceType.VIDEO, AVIATION,
            yt("flight simulator tutorial for beginners"),
            "Cockpit instruments, takeoffs, and landings for first-time sim pilots."),
        Resource("yt_rocket", "Model rockets for beginners", ResourceType.VIDEO, AVIATION,
            yt("model rocket for beginners kids"),
            "Build, launch, and recover a first model rocket safely."),
        Resource("wright_brothers", "The Wright Brothers: How They Invented the Airplane", ResourceType.BOOK, AVIATION,
            book("The Wright Brothers How They Invented the Airplane Russell Freedman"),
            "Newbery Honor book illustrated with the Wrights' own photographs.", "Grades 5–8"),
        Resource("hidden_figures", "Hidden Figures (Young Readers' Edition)", ResourceType.BOOK, AVIATION,
            book("Hidden Figures Young Readers Edition Shetterly"),
            "The NASA mathematicians who helped win the space race.", "Grades 5–8"),
        Resource("tuskegee", "Who Were the Tuskegee Airmen?", ResourceType.BOOK, AVIATION,
            book("Who Were the Tuskegee Airmen Sherri Smith"),
            "America's first Black military pilots and their WWII service.", "Grades 4–7"),
        Resource("rocket_boys", "Rocket Boys", ResourceType.BOOK, AVIATION,
            book("Rocket Boys Homer Hickam"),
            "A coal-town teen builds rockets and becomes a NASA engineer: the true story behind October Sky.", "Grades 8+"),

        // Health
        Resource("healthy_children", "HealthyChildren.org (pediatricians)", ResourceType.WEBSITE, HEALTH,
            "https://www.healthychildren.org",
            "American Academy of Pediatrics advice on sleep, nutrition, sports, and growth.", forParents = true),
        Resource("myplate", "MyPlate", ResourceType.WEBSITE, HEALTH,
            "https://www.myplate.gov",
            "Simple, official nutrition guidance and healthy meal ideas for kids and teens."),
        Resource("yt_sleep", "Why sleep matters", ResourceType.VIDEO, HEALTH,
            yt("why sleep is important for kids and teens"),
            "How sleep affects growth, grades, mood, and sports."),
        Resource("eat_like_champion", "Eat Like a Champion", ResourceType.BOOK, HEALTH,
            book("Eat Like a Champion Jill Castle"),
            "Sports nutrition for young athletes, written for parents.", forParents = true),

        // Admissions
        Resource("academy_admissions", "Air Force Academy Admissions (official)", ResourceType.WEBSITE, ADMISSIONS,
            "https://www.academyadmissions.com",
            "Requirements, the application, and how to find your Admissions Liaison Officer."),
        Resource("usafa", "usafa.edu (official Academy site)", ResourceType.WEBSITE, ADMISSIONS,
            "https://www.usafa.edu",
            "Academics, majors, athletics, and cadet life at the Academy."),
        Resource("summer_seminar", "Summer Seminar (official)", ResourceType.WEBSITE, ADMISSIONS,
            "https://www.academyadmissions.com/prepare/high-school/summer-seminar/",
            "A week at the Academy the summer before senior year.", "Grade 11"),
        Resource("yt_usafa", "U.S. Air Force Academy on YouTube (official)", ResourceType.VIDEO, ADMISSIONS,
            "https://www.youtube.com/USAFAOfficial",
            "The Academy's official channel: cadet life, events, and news."),
        Resource("yt_usafa_admissions", "Academy Admissions on YouTube (official)", ResourceType.VIDEO, ADMISSIONS,
            "https://www.youtube.com/channel/UCahZjpYehTtZyRC9cIzHC1Q",
            "Videos from the admissions office about preparing and applying."),
        Resource("yt_bct", "What Basic Cadet Training is like", ResourceType.VIDEO, ADMISSIONS,
            yt("Air Force Academy Basic Cadet Training"),
            "A look at the summer training every new cadet completes."),
        Resource("find_rep", "Find your U.S. Representative", ResourceType.WEBSITE, ADMISSIONS,
            "https://www.house.gov/representatives/find-your-representative",
            "Look up your Representative, then find the academy nominations page on their website."),
        Resource("find_senators", "Find your U.S. Senators", ResourceType.WEBSITE, ADMISSIONS,
            "https://www.senate.gov/senators/senators-contact.htm",
            "Both of your Senators can nominate. Check each office's process and deadline."),
        Resource("afrotc", "Air Force ROTC", ResourceType.WEBSITE, ADMISSIONS,
            "https://www.afrotc.com",
            "Scholarships and another path to becoming an Air Force or Space Force officer."),
    )

    private val byId: Map<String, Resource> = all.associateBy { it.id }

    /** Which resources to show under each checklist target. */
    internal val milestoneLinks: Map<String, List<String>> = mapOf(
        "g6_acad_math" to listOf("khan_6", "yt_mathantics", "spectrum_math"),
        "g6_acad_read" to listOf("commonlit", "wright_brothers", "boys_in_boat"),
        "g6_acad_advanced" to listOf("aops_prealgebra", "khan_math"),
        "g6_fit_active" to listOf("healthy_children"),
        "g6_fit_form" to listOf("yt_pushup"),
        "g6_fit_pullup" to listOf("yt_pullup"),
        "g6_fit_mile" to listOf("yt_running"),
        "g6_fit_swim" to listOf("yt_swim"),
        "g6_lead_org" to listOf("scouting"),
        "g6_lead_cap" to listOf("cap_join", "cap_faq", "yt_cap"),
        "g6_char_values" to listOf("yt_core_values"),
        "g6_char_honor" to listOf("honor_handbook"),
        "g6_char_volunteer" to listOf("volunteer_match"),
        "g6_av_museum" to listOf("af_museum", "air_space"),
        "g6_av_forces" to listOf("nasa_forces_lesson", "nasa_four_forces", "yt_flight"),
        "g6_health_checkup" to listOf("healthy_children"),
        "g6_health_sleep" to listOf("yt_sleep", "healthy_children"),
        "g6_adm_explore" to listOf("academy_admissions", "yt_usafa"),

        "g7_acad_math" to listOf("khan_math", "yt_mathantics", "aops_prealgebra"),
        "g7_acad_grades" to listOf("khan_math"),
        "g7_acad_writing" to listOf("commonlit"),
        "g7_acad_language" to listOf("duolingo"),
        "g7_fit_cfa" to listOf("cfa_official", "yt_cfa"),
        "g7_fit_goals" to listOf("yt_pullup", "yt_pushup", "yt_running"),
        "g7_fit_swim" to listOf("yt_swim"),
        "g7_lead_role" to listOf("seven_habits"),
        "g7_lead_cap" to listOf("cap_join", "yt_cap"),
        "g7_char_digital" to listOf("common_sense"),
        "g7_char_service" to listOf("volunteer_match"),
        "g7_av_youngeagles" to listOf("young_eagles"),
        "g7_av_stem" to listOf("first_robotics", "code_org"),
        "g7_av_sim" to listOf("yt_sim"),
        "g7_health_checkup" to listOf("healthy_children"),
        "g7_adm_careers" to listOf("yt_usafa", "usafa"),

        "g8_acad_algebra" to listOf("khan_alg1", "yt_mathantics"),
        "g8_acad_plan" to listOf("academy_admissions"),
        "g8_acad_psat" to listOf("sat_practice"),
        "g8_fit_cfa" to listOf("cfa_official", "yt_cfa"),
        "g8_fit_strength" to listOf("strength_book"),
        "g8_lead_rank" to listOf("cap_faq", "scouting"),
        "g8_char_clean" to listOf("make_your_bed"),
        "g8_av_orientation" to listOf("young_eagles", "cap_join"),
        "g8_av_fair" to listOf("yt_rocket", "nasa_bga"),
        "g8_health_injury" to listOf("healthy_children"),
        "g8_adm_eligibility" to listOf("academy_admissions"),
        "g8_adm_camps" to listOf("cap_join", "first_robotics"),

        "g9_acad_geometry" to listOf("khan_math"),
        "g9_acad_biology" to listOf("yt_crashcourse"),
        "g9_acad_language" to listOf("duolingo"),
        "g9_acad_cs" to listOf("code_org"),
        "g9_fit_goals" to listOf("cfa_official", "yt_cfa"),
        "g9_lead_program" to listOf("cap_join", "scouting"),
        "g9_lead_goal" to listOf("seven_habits"),
        "g9_av_ground" to listOf("faa_phak", "nasa_bga"),
        "g9_health_nutrition" to listOf("myplate", "eat_like_champion"),
        "g9_adm_academyday" to listOf("find_rep", "find_senators"),

        "g10_acad_courses" to listOf("khan_math", "yt_crashcourse"),
        "g10_acad_psat" to listOf("sat_practice", "khan_sat"),
        "g10_fit_goals" to listOf("cfa_official", "yt_cfa"),
        "g10_char_project" to listOf("volunteer_match"),
        "g10_av_flight" to listOf("faa_phak"),
        "g10_adm_alo" to listOf("academy_admissions"),
        "g10_adm_nominations" to listOf("find_rep", "find_senators"),
        "g10_adm_visit" to listOf("usafa", "yt_usafa"),

        "g11_acad_courses" to listOf("khan_math", "yt_crashcourse"),
        "g11_acad_psat" to listOf("sat_practice"),
        "g11_acad_sat" to listOf("khan_sat", "sat_practice"),
        "g11_fit_goals" to listOf("cfa_official", "yt_cfa"),
        "g11_lead_boysstate" to listOf("boys_state"),
        "g11_adm_seminar" to listOf("summer_seminar"),
        "g11_adm_pcq" to listOf("academy_admissions"),
        "g11_adm_nominate" to listOf("find_rep", "find_senators"),
        "g11_adm_essays" to listOf("yt_usafa_admissions"),
        "g11_adm_seminar_attend" to listOf("summer_seminar"),

        "g12_adm_application" to listOf("academy_admissions", "yt_usafa_admissions"),
        "g12_fit_cfa" to listOf("cfa_official", "yt_cfa"),
        "g12_acad_sat" to listOf("khan_sat", "sat_practice"),
        "g12_acad_finish" to listOf("khan_math"),
        "g12_adm_deadline" to listOf("academy_admissions"),
        "g12_adm_backup" to listOf("afrotc"),
        "g12_fit_bct" to listOf("yt_bct"),
        "g12_char_prepare" to listOf("honor_handbook"),
        "g12_adm_report" to listOf("yt_bct"),
    )

    fun resource(id: String): Resource? = byId[id]

    fun forMilestone(milestoneId: String): List<Resource> =
        milestoneLinks[milestoneId].orEmpty().mapNotNull(byId::get)
}

private fun yt(query: String): String =
    "https://www.youtube.com/results?search_query=" + URLEncoder.encode(query, "UTF-8")

private fun book(query: String): String =
    "https://openlibrary.org/search?q=" + URLEncoder.encode(query, "UTF-8")
