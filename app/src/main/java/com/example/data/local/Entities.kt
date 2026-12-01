package com.example.data.local

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "registered_accounts")
data class RegisteredAccountEntity(
    @PrimaryKey val id: String,
    val userCode: String,
    val email: String,
    val phone: String,
    val passwordHash: String,
    val authProvider: String,
    val createdAt: Long,
)

@Entity(tableName = "user_profiles")
data class UserProfileEntity(
    @PrimaryKey val id: String,
    val userCode: String,
    val displayName: String,
    val bio: String,
    val gender: String,
    val country: String,
    val avatarIndex: Int,
    val avatarUri: String?,
    val coins: Long,
    val diamonds: Long,
    val wealthLevel: Int,
    val charmLevel: Int,
    val vipLevel: Int,
    val vipExpiresAt: Long,
    val totalCoinsSpent: Long,
    val totalDiamondsEarned: Long,
    val equippedFrameId: String?,
    val equippedVehicleId: String?,
    val agencyId: String?,
    val agencyRole: String,
    val familyId: String?,
    val familyRole: String,
    val cpPartnerId: String?,
    val cpPartnerName: String?,
    val cpPartnerAvatarIndex: Int,
    val cpPartnerAvatarUri: String?,
    val cpPartnerFrameId: String?,
    val cpLevel: Int,
    val cpXp: Long,
    val cpStartedAt: Long,
    val lastFamilyRewardAt: Long,
    val followersCount: Int,
    val followingCount: Int,
    val friendsCount: Int,
    val isOnline: Boolean,
    val lastCheckInAt: Long,
    val checkInStreak: Int,
    val micTargetEnabled: Boolean,
    val micTargetProgress: Int,
    val micTargetGoal: Int,
    val showEntryAndGiftEffects: Boolean,
    val showMicSeatEffects: Boolean,
    val hideRoomChatText: Boolean,
    val language: String,
    val notificationsEnabled: Boolean,
    val soundEffectsEnabled: Boolean,
)

@Entity(tableName = "voice_rooms")
data class VoiceRoomEntity(
    @PrimaryKey val id: String,
    val title: String,
    val topic: String,
    val ownerId: String,
    val hostName: String,
    val hostAvatarIndex: Int,
    val hostAvatarUri: String?,
    val roomAvatarUri: String?,
    val category: String,
    val country: String,
    val seatCount: Int,
    val onlineCount: Int,
    val backgroundIndex: Int,
    val pinCode: String?,
    val isLive: Boolean,
    val showMicTarget: Boolean,
    val allowPkInvite: Boolean,
    val pkActive: Boolean,
    val pkTitle: String,
    val pkLeftLabel: String,
    val pkRightLabel: String,
    val pkLeftScore: Long,
    val pkRightScore: Long,
    val pkStartAt: Long,
    val pkEndAt: Long,
    val createdAt: Long,
)

@Entity(tableName = "mic_seats")
data class MicSeatEntity(
    @PrimaryKey val id: String,
    val roomId: String,
    val seatIndex: Int,
    val occupantId: String?,
    val occupantCode: String?,
    val occupantName: String?,
    val avatarIndex: Int,
    val avatarUri: String?,
    val frameId: String?,
    val vipLevel: Int,
    val isHost: Boolean,
    val isMuted: Boolean,
    val isLocked: Boolean,
    val isLocalUser: Boolean,
    val isModeratorSeat: Boolean,
    val isVipSeat: Boolean,
    val charismaPoints: Long,
)

@Entity(tableName = "room_messages")
data class RoomMessageEntity(
    @PrimaryKey val id: String,
    val roomId: String,
    val senderId: String,
    val senderName: String,
    val senderVipLevel: Int,
    val senderWealthLevel: Int,
    val senderCharmLevel: Int,
    val senderAvatarIndex: Int,
    val senderAvatarUri: String?,
    val isSenderRoomOwner: Boolean,
    val content: String,
    val messageType: String,
    val giftEmoji: String?,
    val timestamp: Long,
)

@Entity(tableName = "store_items")
data class StoreItemEntity(
    @PrimaryKey val id: String,
    val name: String,
    val description: String,
    val category: String,
    val priceCoins: Long,
    val vipRequired: Int,
    val durationDays: Int,
    val badgeText: String,
    val accentHex: String,
    val assetKey: String,
)

@Entity(tableName = "owned_store_items")
data class OwnedStoreItemEntity(
    @PrimaryKey val id: String,
    val ownerId: String,
    val itemId: String,
    val category: String,
    val isEquipped: Boolean,
    val purchasedAt: Long,
    val expiresAt: Long,
)

@Entity(tableName = "wallet_transactions")
data class WalletTransactionEntity(
    @PrimaryKey val id: String,
    val ownerId: String,
    val title: String,
    val category: String,
    val amount: Long,
    val isCredit: Boolean,
    val currency: String,
    val timestamp: Long,
)

@Entity(tableName = "agencies")
data class AgencyEntity(
    @PrimaryKey val id: String,
    val name: String,
    val code: String,
    val ownerId: String,
    val ownerName: String,
    val level: Int,
    val commissionPercent: Int,
    val memberCount: Int,
    val totalDiamonds: Long,
    val claimableDiamonds: Long,
    val isJoined: Boolean,
    val description: String,
)

@Entity(tableName = "agency_members")
data class AgencyMemberEntity(
    @PrimaryKey val id: String,
    val agencyId: String,
    val userId: String,
    val userCode: String,
    val name: String,
    val avatarIndex: Int,
    val avatarUri: String?,
    val role: String,
    val diamondsEarned: Long,
    val micHours: Float,
    val micSecondsTotal: Long,
    val isLocalUser: Boolean,
)

@Entity(tableName = "user_relations")
data class UserRelationEntity(
    @PrimaryKey val id: String,
    val ownerId: String,
    val targetId: String,
    val targetName: String,
    val targetCode: String,
    val targetAvatarIndex: Int,
    val targetAvatarUri: String?,
    val targetVipLevel: Int,
    val isFollowing: Boolean,
    val isFriend: Boolean,
    val isBlocked: Boolean,
    val updatedAt: Long,
)

@Entity(tableName = "room_bans")
data class RoomBanEntity(
    @PrimaryKey val id: String,
    val roomId: String,
    val userId: String,
    val userName: String,
    val userCode: String,
    val bannedAt: Long,
)

@Entity(tableName = "room_reports")
data class RoomReportEntity(
    @PrimaryKey val id: String,
    val roomId: String,
    val reporterId: String,
    val reason: String,
    val createdAt: Long,
)

@Entity(tableName = "direct_messages")
data class DirectMessageEntity(
    @PrimaryKey val id: String,
    val ownerId: String,
    val peerId: String,
    val peerName: String,
    val peerCode: String,
    val peerAvatarIndex: Int,
    val peerAvatarUri: String?,
    val peerVipLevel: Int,
    val senderId: String,
    val content: String,
    val timestamp: Long,
)

@Entity(tableName = "gift_logs")
data class GiftLogEntity(
    @PrimaryKey val id: String,
    val roomId: String,
    val senderId: String,
    val senderName: String,
    val senderAvatarIndex: Int,
    val senderAvatarUri: String?,
    val senderFrameId: String?,
    val recipientId: String,
    val recipientName: String,
    val recipientAvatarIndex: Int,
    val recipientAvatarUri: String?,
    val recipientFrameId: String?,
    val giftId: String,
    val giftName: String,
    val giftEmoji: String,
    val coinsSpent: Long,
    val diamondsAwarded: Long,
    val timestamp: Long,
)

@Entity(tableName = "followed_rooms")
data class FollowRoomEntity(
    @PrimaryKey val id: String,
    val userId: String,
    val roomId: String,
    val followedAt: Long,
)

@Entity(tableName = "room_presences")
data class RoomPresenceEntity(
    @PrimaryKey val id: String,
    val roomId: String,
    val userId: String,
    val joinedAt: Long,
    val lastHeartbeatAt: Long,
)

@Entity(tableName = "mic_invites")
data class MicInviteEntity(
    @PrimaryKey val id: String,
    val roomId: String,
    val fromUserId: String,
    val fromName: String,
    val toUserId: String,
    val seatIndex: Int,
    val createdAt: Long,
)

@Entity(tableName = "room_user_charisma")
data class RoomUserCharismaEntity(
    @PrimaryKey val id: String,
    val roomId: String,
    val userId: String,
    val points: Long,
    val windowStartAt: Long,
    val expiresAt: Long,
)

@Entity(tableName = "families")
data class FamilyEntity(
    @PrimaryKey val id: String,
    val name: String,
    val code: String,
    val slogan: String,
    val emblemEmoji: String,
    val leaderId: String,
    val leaderName: String,
    val memberCount: Int,
    val familyLevel: Int,
    val familyXp: Long,
    val dailyRewardCoins: Long,
    val createdAt: Long,
)

@Entity(tableName = "family_members")
data class FamilyMemberEntity(
    @PrimaryKey val id: String,
    val familyId: String,
    val userId: String,
    val userCode: String,
    val name: String,
    val avatarIndex: Int,
    val avatarUri: String?,
    val vipLevel: Int,
    val wealthLevel: Int,
    val contributionXp: Long,
    val role: String,
    val joinedAt: Long,
)

@Entity(tableName = "cp_requests")
data class CpRequestEntity(
    @PrimaryKey val id: String,
    val fromUserId: String,
    val fromName: String,
    val fromCode: String,
    val fromAvatarIndex: Int,
    val fromAvatarUri: String?,
    val fromFrameId: String?,
    val toUserId: String,
    val toName: String,
    val toCode: String,
    val status: String,
    val createdAt: Long,
)

@Entity(tableName = "mic_session_logs")
data class MicSessionLogEntity(
    @PrimaryKey val id: String,
    val userId: String,
    val agencyId: String?,
    val dayStartMs: Long,
    val seconds: Long,
    val updatedAt: Long,
)

@Entity(tableName = "active_session")
data class ActiveSessionEntity(
    @PrimaryKey val id: Int = 1,
    val accountId: String?,
)
