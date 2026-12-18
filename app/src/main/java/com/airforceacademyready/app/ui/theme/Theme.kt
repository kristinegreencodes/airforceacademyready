package com.airforceacademyready.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight

val Navy = Color(0xFF0B1F3A)
val AirForceBlue = Color(0xFF00308F)
val Gold = Color(0xFFFFB81C)
/** Gold dark enough to read as text on white. */
val GoldText = Color(0xFF8F6300)
val Silver = Color(0xFFB8C2CC)
val Success = Color(0xFF2E7D32)

val HeaderBrush: Brush = Brush.verticalGradient(listOf(Navy, Color(0xFF0F2D5C), AirForceBlue))

private val Colors = lightColorScheme(
    primary = AirForceBlue,
    onPrimary = Color.White,
    primaryContainer = Color(0xFFDCE6FF),
    onPrimaryContainer = Navy,
    secondary = GoldText,
    onSecondary = Color.White,
    secondaryContainer = Color(0xFFFFEDC2),
    onSecondaryContainer = Color(0xFF3D2A00),
    tertiary = Color(0xFF00897B),
    background = Color(0xFFF3F5F9),
    onBackground = Color(0xFF111827),
    surface = Color.White,
    onSurface = Color(0xFF111827),
    surfaceVariant = Color(0xFFE7EBF2),
    onSurfaceVariant = Color(0xFF4B5563),
    surfaceContainerLowest = Color.White,
    surfaceContainerLow = Color(0xFFF9FAFC),
    surfaceContainer = Color.White,
    surfaceContainerHigh = Color(0xFFF1F4F8),
    surfaceContainerHighest = Color(0xFFE7EBF2),
    outline = Color(0xFFC5CCD6),
    outlineVariant = Color(0xFFE1E6ED),
)

private val AppTypography = Typography().run {
    copy(
        headlineSmall = headlineSmall.copy(fontWeight = FontWeight.Bold),
        titleLarge = titleLarge.copy(fontWeight = FontWeight.Bold),
        titleMedium = titleMedium.copy(fontWeight = FontWeight.SemiBold),
        titleSmall = titleSmall.copy(fontWeight = FontWeight.SemiBold),
    )
}

@Composable
fun AfaReadyTheme(content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = Colors, typography = AppTypography, content = content)
}
