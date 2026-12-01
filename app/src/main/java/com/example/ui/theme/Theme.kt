package com.example.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val MasoudiColorScheme = lightColorScheme(
    primary = ActionBlack,
    onPrimary = Color.White,
    secondary = GoldPrimary,
    onSecondary = Color.White,
    background = CreamBackground,
    onBackground = TextPrimary,
    surface = PureWhiteSurface,
    onSurface = TextPrimary,
    surfaceVariant = SoftGoldSurface,
    onSurfaceVariant = TextSecondary,
    outline = SoftCreamBorder,
)

@Composable
fun MasoudiTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = MasoudiColorScheme,
        typography = SadaTypography,
        content = content,
    )
}
