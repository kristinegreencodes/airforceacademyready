package com.airforceacademyready.app.data

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AssignmentTurnedIn
import androidx.compose.material.icons.filled.FitnessCenter
import androidx.compose.material.icons.filled.Flight
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.MonitorHeart
import androidx.compose.material.icons.filled.School
import androidx.compose.material.icons.filled.Shield
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector

/** The seven areas an Air Force Academy candidate is measured on. */
enum class Category(
    val title: String,
    val shortTitle: String,
    val description: String,
    val color: Color,
    /** A darker shade of [color], readable as text on a light background. */
    val deep: Color,
    val icon: ImageVector,
) {
    ACADEMICS(
        title = "Academics",
        shortTitle = "Academics",
        description = "Grades, course rigor, math and science, and the SAT/ACT. Academics are roughly half of the admissions evaluation.",
        color = Color(0xFF1E6FD9),
        deep = Color(0xFF1558B0),
        icon = Icons.Filled.School,
    ),
    FITNESS(
        title = "Physical Fitness",
        shortTitle = "Fitness",
        description = "Sports and training for the six-event Candidate Fitness Assessment (CFA). Fitness goals in this app are suggestions, not official standards.",
        color = Color(0xFFE4572E),
        deep = Color(0xFFB83D18),
        icon = Icons.Filled.FitnessCenter,
    ),
    LEADERSHIP(
        title = "Leadership & Activities",
        shortTitle = "Leadership",
        description = "Teams, clubs, Scouts, Civil Air Patrol, JROTC, jobs, and leadership titles that show growing responsibility.",
        color = Color(0xFF7B4FD0),
        deep = Color(0xFF5E37AE),
        icon = Icons.Filled.Groups,
    ),
    CHARACTER(
        title = "Character & Honor",
        shortTitle = "Character",
        description = "Integrity, service to others, and a clean record: the heart of the Cadet Honor Code.",
        color = Color(0xFF00897B),
        deep = Color(0xFF00695C),
        icon = Icons.Filled.Shield,
    ),
    AVIATION(
        title = "Aviation & STEM",
        shortTitle = "Aviation",
        description = "Flight, rockets, robotics, coding, and engineering to fuel the passion for air and space.",
        color = Color(0xFF0097D7),
        deep = Color(0xFF0072A3),
        icon = Icons.Filled.Flight,
    ),
    HEALTH(
        title = "Health & Medical",
        shortTitle = "Health",
        description = "Checkups, vision, sleep, nutrition, and the medical records needed for the DoDMERB medical exam.",
        color = Color(0xFF43A047),
        deep = Color(0xFF2E7D32),
        icon = Icons.Filled.MonitorHeart,
    ),
    ADMISSIONS(
        title = "Admissions Steps",
        shortTitle = "Admissions",
        description = "Research, eligibility, nominations, the application, interviews, and the appointment.",
        color = Color(0xFFC9932B),
        deep = Color(0xFF8A6212),
        icon = Icons.Filled.AssignmentTurnedIn,
    ),
}
