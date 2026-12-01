package com.example.data.local

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase

@Database(
    entities = [
        RegisteredAccountEntity::class,
        UserProfileEntity::class,
        VoiceRoomEntity::class,
        MicSeatEntity::class,
        RoomMessageEntity::class,
        StoreItemEntity::class,
        OwnedStoreItemEntity::class,
        WalletTransactionEntity::class,
        AgencyEntity::class,
        AgencyMemberEntity::class,
        UserRelationEntity::class,
        RoomBanEntity::class,
        RoomReportEntity::class,
        DirectMessageEntity::class,
        GiftLogEntity::class,
        FollowRoomEntity::class,
        RoomPresenceEntity::class,
        MicInviteEntity::class,
        RoomUserCharismaEntity::class,
        FamilyEntity::class,
        FamilyMemberEntity::class,
        CpRequestEntity::class,
        MicSessionLogEntity::class,
        ActiveSessionEntity::class,
    ],
    version = 1,
    exportSchema = false,
)
abstract class SadaDatabase : RoomDatabase() {
    abstract fun sadaDao(): SadaDao

    companion object {
        @Volatile
        private var INSTANCE: SadaDatabase? = null

        fun getInstance(context: Context): SadaDatabase {
            return INSTANCE ?: synchronized(this) {
                INSTANCE ?: Room.databaseBuilder(
                    context.applicationContext,
                    SadaDatabase::class.java,
                    "masoudi_room_db",
                )
                    .fallbackToDestructiveMigration(dropAllTables = true)
                    .build()
                    .also { INSTANCE = it }
            }
        }
    }
}
