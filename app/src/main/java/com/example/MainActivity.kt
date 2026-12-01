package com.example

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.lifecycle.viewmodel.compose.viewModel
import com.example.ui.SadaViewModel
import com.example.ui.screens.AuthScreen
import com.example.ui.theme.MasoudiTheme
import com.example.ui.MainTab
import com.example.ui.SubOverlay
import com.example.ui.screens.AccountHubScreen
import com.example.ui.screens.AgencyScreen
import com.example.ui.screens.ChatTabScreen
import com.example.ui.screens.CpSystemScreen
import com.example.ui.screens.FamilyScreen
import com.example.ui.screens.RankingsScreen
import com.example.ui.screens.SearchScreen
import com.example.ui.screens.SettingsScreen
import com.example.ui.screens.StoreAndVipScreen
import com.example.ui.screens.UserProfileDetailScreen
import com.example.ui.screens.WalletAndProfileScreen
import com.example.ui.screens.RoomsLobbyScreen

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: android.os.Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            MasoudiTheme {
                val sadaViewModel: SadaViewModel = viewModel()
                val activeAccountId by sadaViewModel.activeAccountId.collectAsState()

                Box(modifier = Modifier.fillMaxSize()) {
                    if (activeAccountId == null) {
                        AuthScreen(sadaViewModel)
                    } else {
                        MainAppScreen(sadaViewModel)
                    }
                }
            }
        }
    }
}

@androidx.compose.runtime.Composable
private fun MainAppScreen(viewModel: SadaViewModel) {
    val selectedTab by viewModel.selectedTab.collectAsState()
    val activeOverlay by viewModel.activeOverlay.collectAsState()

    androidx.compose.foundation.layout.Box(modifier = androidx.compose.ui.Modifier.fillMaxSize()) {
        when (selectedTab) {
            MainTab.ROOMS -> RoomsLobbyScreen(viewModel)
            MainTab.CHAT -> ChatTabScreen(viewModel)
            MainTab.PROFILE -> AccountHubScreen(viewModel)
        }

        when (activeOverlay) {
            SubOverlay.NONE -> Unit
            SubOverlay.PROFILE_DETAIL -> {
                val profile by viewModel.selectedUserProfile.collectAsState()
                profile?.let { UserProfileDetailScreen(viewModel, it) { viewModel.setActiveOverlay(SubOverlay.NONE) } }
            }
            SubOverlay.CP -> CpSystemScreen(viewModel) { viewModel.setActiveOverlay(SubOverlay.NONE) }
            SubOverlay.WALLET -> WalletAndProfileScreen(viewModel) { viewModel.setActiveOverlay(SubOverlay.NONE) }
            SubOverlay.STORE_VIP -> StoreAndVipScreen(viewModel) { viewModel.setActiveOverlay(SubOverlay.NONE) }
            SubOverlay.AGENCY -> AgencyScreen(viewModel) { viewModel.setActiveOverlay(SubOverlay.NONE) }
            SubOverlay.FAMILY -> FamilyScreen(viewModel) { viewModel.setActiveOverlay(SubOverlay.NONE) }
            SubOverlay.SEARCH -> SearchScreen(viewModel) { viewModel.setActiveOverlay(SubOverlay.NONE) }
            SubOverlay.SETTINGS -> SettingsScreen(viewModel) { viewModel.setActiveOverlay(SubOverlay.NONE) }
            SubOverlay.IN_ROOM_CHAT -> Unit
            SubOverlay.RANKINGS -> RankingsScreen(viewModel) { viewModel.setActiveOverlay(SubOverlay.NONE) }
        }

        com.example.ui.EntranceGiftOverlay(viewModel)
        com.example.ui.SnackbarOverlay(viewModel)

        com.example.ui.AppBottomNavigation(viewModel)
    }
}
