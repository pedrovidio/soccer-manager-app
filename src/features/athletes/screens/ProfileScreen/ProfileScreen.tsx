import React from 'react';
import { ActivityIndicator, Alert, Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Arena } from '@ui/tokens/theme';
import { AttributesCard } from './AttributesCard';
import { ProfileActions } from './ProfileActions';
import { ProfileHero } from './ProfileHero';
import { ProfileSticker } from './sticker/ProfileSticker';
import { styles } from './styles';
import { useProfileScreen } from './useProfileScreen';
import { isStickerCameraSupported } from '../../stickerCamera/stickerCutout';
import { CoachTarget } from '@features/onboarding/CoachTarget';
import { ScreenGuide } from '@features/onboarding/ScreenGuide';
import { resetTips } from '@features/onboarding/onboardingStore';

export function ProfileScreen() {
  const controller = useProfileScreen();
  const { profile } = controller;

  if (controller.isLoading && !profile.dashboard) {
    return (
      <View style={[styles.safe, styles.center]}>
        <ActivityIndicator size="large" color={Arena.neon} />
      </View>
    );
  }

  return (
    <View style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {profile.photoFormat === 'photo' && profile.photoUrl ? (
          <ProfileHero
            name={profile.name}
            overall={profile.overall}
            photoUrl={profile.photoUrl}
            isPremium={profile.stickerVariant === 'shine'}
            position={profile.position}
            status={profile.status}
            onEdit={controller.goEditProfile}
          />
        ) : (
          <ProfileSticker
            variant={profile.stickerVariant}
            name={profile.name}
            overall={profile.overall}
            stickerPhotoUrl={profile.stickerPhotoUrl}
            position={profile.position}
            status={profile.status}
            points={controller.careerStats.points}
            goals={controller.careerStats.goals}
            onEdit={controller.goEditProfile}
          />
        )}
        {isStickerCameraSupported() ? (
          <CoachTarget id="profile-sticker">
          <TouchableOpacity style={styles.stickerShoot} onPress={controller.goStickerCamera} accessibilityRole="button">
            <Ionicons name="camera" size={18} color={Arena.neon} />
            <Text style={styles.stickerShootText}>{profile.stickerPhotoUrl ? 'Tirar outra foto da figurinha' : 'Tirar foto da figurinha'}</Text>
          </TouchableOpacity>
          </CoachTarget>
        ) : null}
        {controller.promotionInfo.show ? (
          <PromotionCard
            canPromote={controller.promotionInfo.canPromote}
            isCurrentlyFeatured={controller.promotionInfo.isCurrentlyFeatured}
            featuredUntil={controller.promotionInfo.featuredUntil}
            isPromoting={controller.promotionInfo.isPromoting}
            daysUntilNextPromotion={controller.promotionInfo.daysUntilNextPromotion}
            onPromote={controller.promoteProfile}
          />
        ) : null}
        <AttributesCard stats={profile.stats} />
        <ProfileActions
          onGroups={controller.goGroups}
          onShowTips={() => { resetTips(); Alert.alert('Dicas ligadas', 'As dicas vão aparecer de novo na próxima vez que você abrir cada tela.'); }}
          onLogout={controller.confirmLogout}
          onDeleteAccount={controller.openDeleteAccountModal}
        />
      </ScrollView>
      <DeleteAccountModal
        confirmationText={controller.deleteAccountState.confirmationText}
        typedConfirmation={controller.deleteAccountState.typedConfirmation}
        isVisible={controller.deleteAccountState.isModalVisible}
        canConfirm={controller.deleteAccountState.canConfirm}
        isDeleting={controller.deleteAccountState.isDeleting}
        onChangeConfirmation={controller.setDeleteConfirmation}
        onCancel={controller.closeDeleteAccountModal}
        onConfirm={controller.deleteAccount}
      />
      <Modal visible={controller.promotionInfo.showSimulatedAd} transparent animationType="fade">
        <View style={styles.adBackdrop}>
          <Ionicons name="tv-outline" size={48} color={Arena.neon} style={{ marginBottom: 10 }} />
          <Text style={styles.adTitle}>Assistindo anúncio premiado...</Text>
          <View style={styles.adCountdownCircle}>
            <Text style={styles.adCountdownText}>{controller.promotionInfo.adCountdown}</Text>
          </View>
          <Text style={styles.adHint}>Seu perfil será destacado após o término do vídeo.</Text>
        </View>
      </Modal>
      <ScreenGuide screen="profile" />
    </View>
  );
}

function DeleteAccountModal({
  confirmationText,
  typedConfirmation,
  isVisible,
  canConfirm,
  isDeleting,
  onChangeConfirmation,
  onCancel,
  onConfirm,
}: {
  confirmationText: string;
  typedConfirmation: string;
  isVisible: boolean;
  canConfirm: boolean;
  isDeleting: boolean;
  onChangeConfirmation: (value: string) => void;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal visible={isVisible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          <View style={styles.modalIcon}>
            <Ionicons name="warning-outline" size={24} color={Arena.buttonLabelPrimary} />
          </View>
          <Text style={styles.modalTitle}>Excluir minha conta</Text>
          <Text style={styles.modalDescription}>
            Esta acao e irreversivel. Seus dados pessoais serao apagados e seu historico esportivo ficara anonimizado.
          </Text>
          <Text style={styles.modalHint}>Digite {confirmationText} para confirmar.</Text>
          <TextInput
            value={typedConfirmation}
            onChangeText={onChangeConfirmation}
            autoCapitalize="characters"
            editable={!isDeleting}
            placeholder={confirmationText}
            placeholderTextColor={Arena.textSubtle}
            style={styles.modalInput}
          />
          <View style={styles.modalActions}>
            <TouchableOpacity
              style={[styles.modalButton, styles.modalCancelButton]}
              onPress={onCancel}
              disabled={isDeleting}
            >
              <Text style={styles.modalCancelText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalButton, styles.modalDeleteButton, !canConfirm && styles.modalButtonDisabled]}
              onPress={onConfirm}
              disabled={!canConfirm || isDeleting}
            >
              {isDeleting ? (
                <ActivityIndicator size="small" color={Arena.buttonLabelPrimary} />
              ) : (
                <Text style={styles.modalDeleteText}>Excluir</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

/** Fim do destaque: 'hoje às 21:30' ou 'amanhã às 09:15'. */
function featuredUntilLabel(until: Date, now = new Date()): string {
  const hhmm = until.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  return until.toDateString() === now.toDateString() ? `hoje às ${hhmm}` : `amanhã às ${hhmm}`;
}

function PromotionCard({
  canPromote,
  isCurrentlyFeatured,
  featuredUntil,
  isPromoting,
  daysUntilNextPromotion,
  onPromote,
}: {
  canPromote: boolean;
  isCurrentlyFeatured: boolean;
  featuredUntil: Date | null;
  isPromoting: boolean;
  daysUntilNextPromotion: number;
  onPromote: () => void;
}) {
  return (
    <View style={styles.promotionCard}>
      <View style={styles.promotionHeader}>
        <Ionicons name="rocket-outline" size={20} color={Arena.neon} />
        <Text style={styles.promotionTitle}>Destaque do Mês</Text>
      </View>
      <Text style={styles.promotionDescription}>
        Uma vez por mês, assista a um vídeo e ganhe 24h de Premium: seu perfil aparece primeiro nos convites dos grupos e ganha prioridade nas filas de espera de vagas.
      </Text>

      {isCurrentlyFeatured ? (
        <View style={styles.promotionStatusBadge}>
          <Ionicons name="sparkles" size={14} color={Arena.neon} style={{ marginRight: 4 }} />
          <Text style={styles.promotionStatusText}>{featuredUntil ? `Destaque ativo até ${featuredUntilLabel(featuredUntil)}` : 'Destaque ativo'}</Text>
        </View>
      ) : canPromote ? (
        <TouchableOpacity
          style={[styles.promotionBtn, isPromoting && styles.promotionBtnDisabled]}
          onPress={onPromote}
          disabled={isPromoting}
          activeOpacity={0.8}
        >
          <Ionicons name="play-circle-outline" size={18} color={Arena.buttonLabelPrimary} style={{ marginRight: 4 }} />
          <Text style={styles.promotionBtnText}>
            {isPromoting ? 'Carregando vídeo...' : 'Destacar meu perfil hoje'}
          </Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.promotionLockedBadge}>
          <Ionicons name="lock-closed" size={14} color={Arena.textSubtle} style={{ marginRight: 4 }} />
          <Text style={styles.promotionLockedText}>
            Próximo destaque em {daysUntilNextPromotion} {daysUntilNextPromotion === 1 ? 'dia' : 'dias'}
          </Text>
        </View>
      )}
    </View>
  );
}
