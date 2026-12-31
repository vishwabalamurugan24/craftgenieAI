import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  Modal,
  ScrollView,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';

import { BACKEND_URL } from '../utils/config';
import { buildListingText, listingDescription, listingTitle } from '../utils/listingText';
import { useStrings } from '../utils/i18n';
import { getAppLanguage } from '../utils/languageStore';
import { NetError, fetchWithTimeout, netErrorMessage } from '../utils/net';
import { getLocalDrafts, removeLocalDraft, syncLocalDrafts, uploadLocalDraft } from '../utils/localDrafts';

const COLORS = {
  primary: '#005454',
  onPrimary: '#FFFFFF',
  primaryContainer: '#0D6E6E',
  onPrimaryContainer: '#FFFFFF',
  secondary: '#904D00',
  secondaryContainer: '#FD9839',
  onSecondaryContainer: '#693600',
  successContainer: '#D3F3DF',
  onSuccessContainer: '#0B3B21',
  errorContainer: '#FFDAD6',
  onErrorContainer: '#93000A',
  surface: '#F7FAF9',
  surfaceContainer: '#EBEEEE',
  surfaceContainerLow: '#F1F4F3',
  surfaceContainerLowest: '#FFFFFF',
  surfaceVariant: '#DAE5E4',
  onSurface: '#181C1C',
  onSurfaceVariant: '#3E4948',
  outlineVariant: '#BEC9C8',
};

const CLEANED_IMAGE =
  'https://lh3.googleusercontent.com/aida/ALJJyrCl3cdb3gdjdcU0ozokIUpXg2DLpBUMJsp5jz-foRFaN6mAgMjWlzJ7Dh-BJ2ihX-fA3_6HokI1eP0zTlBVs-_3TQxgXtnAVljFXGkNkyi5su1OZplH6bSVjfR01NsOGsqYjkv-KFE_UWBVUwWlsHw3TtBD1RUnZcSFwE4u_qkQB7bIc_Tnab6fF44jbjR8_145t1_-u8Ds3C_SDGL9aQWy0CMkZW4qQoNso6Z9YtDi_32MqN22CS1nOG6Q';

type Listing = {
  id: string;
  title: string;
  language?: string;
  title_local?: string;
  description_local?: string;
  price: number;
  description_en: string;
  description_hi?: string;
  image_url?: string;
  tags?: string[];
  status?: string;
  local?: boolean;
  localId?: string;
};

export default function MyProductsScreen({ navigation, route }: any) {
  const t = useStrings();
  const lang = getAppLanguage() || 'en';
  const isPreview = route?.params?.preview === true;
  const [products, setProducts] = useState<Listing[]>(
    isPreview
      ? [
          {
            id: 'preview-product',
            title: t.mpPreviewTitle,
            language: lang,
            title_local: t.mpPreviewTitle,
            description_local: t.mpPreviewDesc,
            price: 650,
            description_en: t.mpPreviewDesc,
            description_hi: t.mpPreviewDesc,
            status: 'active',
            tags: ['handwoven', 'cotton'],
            image_url: CLEANED_IMAGE,
          },
        ]
      : []
  );
  const [loading, setLoading] = useState(!isPreview);
  const [loadError, setLoadError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const [showDetail, setShowDetail] = useState(false);
  const [selected, setSelected] = useState<Listing | null>(null);
  const [filter, setFilter] = useState<'all' | 'live' | 'draft'>('all');
  const [helpOpen, setHelpOpen] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      setLoadError('');
      // Upload phone drafts first when the network is back.
      await syncLocalDrafts().catch(() => undefined);
      const pending = await getLocalDrafts();
      const localItems: Listing[] = pending.map((d) => ({
        id: d.id,
        localId: d.id,
        local: true,
        title: d.payload.title,
        language: d.payload.language,
        title_local: d.payload.title_local,
        description_local: d.payload.description_local,
        description_en: d.payload.description_en,
        description_hi: d.payload.description_hi,
        price: d.payload.price,
        tags: d.payload.tags,
        image_url: d.payload.image_base64,
        status: 'draft',
      }));
      try {
        const [draftsRes, activeRes] = await Promise.all([
          fetchWithTimeout(`${BACKEND_URL}/api/listings/drafts`),
          fetchWithTimeout(`${BACKEND_URL}/api/listings/all`),
        ]);
        if (!draftsRes.ok || !activeRes.ok) throw new Error('load failed');
        const [drafts, active] = await Promise.all([draftsRes.json(), activeRes.json()]);
        setProducts([...localItems, ...(drafts.listings || []), ...(active.listings || [])]);
      } catch (error) {
        console.error(error);
        setProducts(localItems);
        setLoadError(error instanceof NetError ? netErrorMessage(t, error) : t.mpNetworkErrBody);
      }
    } finally {
      setLoading(false);
    }
  }, [t]);

  useFocusEffect(
    useCallback(() => {
      if (!isPreview) void loadAll();
    }, [loadAll, isPreview]),
  );

  const copyText = async (item: Listing) => {
    await Clipboard.setStringAsync(
      buildListingText({
        title: item.title,
        description_en: item.description_en,
        description_hi: item.description_hi,
        price: item.price,
        tags: item.tags,
      })
    );
    Alert.alert(t.mpCopiedTitle, t.mpCopiedBody);
  };

  const uploadLocal = async (item: Listing) => {
    const localId = item.localId;
    if (!localId) return;
    try {
      setBusyId(item.id);
      const pending = await getLocalDrafts();
      const draft = pending.find((d) => d.id === localId);
      if (!draft) {
        await loadAll();
        return;
      }
      await uploadLocalDraft(draft);
      await removeLocalDraft(localId);
      setSelected(null);
      setShowDetail(false);
      await loadAll();
    } catch (error) {
      const detail =
        error instanceof NetError ? netErrorMessage(t, error) : (error as any)?.message;
      Alert.alert(t.mpUploadFailedTitle, detail ? `${t.mpUploadFailedBody}\n${detail}` : t.mpUploadFailedBody);
    } finally {
      setBusyId(null);
    }
  };

  const publish = async (item: Listing) => {
    if (item.local && item.localId) {
      await uploadLocal(item);
      return;
    }
    try {
      setBusyId(item.id);
      const response = await fetchWithTimeout(`${BACKEND_URL}/api/listings/${item.id}/publish`, {
        method: 'POST',
      });
      if (!response.ok) {
        let message = t.mpErrPublish;
        try {
          const error = await response.json();
          message = error.detail || message;
        } catch (e) {
          // ignore
        }
        Alert.alert(t.mpPublishFailed, message);
        return;
      }
      await loadAll();
    } catch (error) {
      Alert.alert(t.netErrTitle, netErrorMessage(t, error));
    } finally {
      setBusyId(null);
    }
  };

  const deleteItem = (item: Listing) => {
    Alert.alert(t.mpDeleteTitle, t.mpDeleteConfirm, [
      { text: t.mpCancel, style: 'cancel' },
      { text: t.mpDeleteTitle, style: 'destructive', onPress: () => Alert.alert(t.mpNotWiredTitle, t.mpNotWiredBody) },
    ]);
  };

  const openDetail = (item: Listing) => {
    setSelected(item);
    setShowDetail(true);
  };

  const toggleDetail = () => setShowDetail((v) => !v);

  const isDraft = (item: Listing) => item.status === 'draft' || item.local === true;

  const badgeFor = (item: Listing) => {
    if (item.local) return { label: t.mpOnPhone, variant: 'draft' as const };
    if (isDraft(item)) return { label: t.badgeDraft, variant: 'draft' as const };
    if (item.status === 'active') return { label: t.badgePublished, variant: 'published' as const };
    return { label: t.badgeLiveEsaras, variant: 'live' as const };
  };

  const filtered = products.filter((p) => {
    if (filter === 'all') return true;
    if (filter === 'live') return !isDraft(p);
    return isDraft(p);
  });

  const counts = {
    all: products.length,
    live: products.filter((p) => !isDraft(p)).length,
    draft: products.filter((p) => isDraft(p)).length,
  };

  const goHome = () => navigation?.navigate('Home');

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Top bar */}
      <View style={styles.topBar}>
        <View style={styles.brand}>
          <Image
            source={require('../assets/logo.png')}
            style={styles.brandIcon}
            resizeMode="contain"
            accessibilityLabel="CraftGenie logo"
          />
          <Text style={styles.brandText}>CraftGenie</Text>
        </View>
        <View style={styles.topActions}>
          <TouchableOpacity style={styles.iconButton} activeOpacity={0.7}>
            <MaterialIcons name="translate" size={24} color={COLORS.onSurface} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.profileButton}
            onPress={() => navigation?.navigate('Profile', { preview: isPreview })}
            activeOpacity={0.7}
            accessibilityLabel="Open Profile"
          >
            <MaterialIcons name="person" size={24} color={COLORS.onPrimaryContainer} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.main}>
        <View style={styles.titleRow}>
          <Text style={styles.pageTitle}>{t.navMyListings}</Text>
          <TouchableOpacity style={styles.toggleButton} onPress={toggleDetail} activeOpacity={0.85}>
            <Text style={styles.toggleButtonText}>{showDetail ? t.mpBackToList : t.mpViewDetail}</Text>
          </TouchableOpacity>
        </View>

        {!showDetail ? (
          /* List view */
          <ScrollView contentContainerStyle={styles.scrollContent}>
            {/* Filter pills */}
            <View style={styles.filterRow}>
              <TouchableOpacity
                style={[styles.filterPill, filter === 'all' && styles.filterPillActive]}
                onPress={() => setFilter('all')}
                activeOpacity={0.85}
              >
                <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>{`${t.mpFilterAll} (${counts.all})`}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.filterPill, filter === 'live' && styles.filterPillActive]}
                onPress={() => setFilter('live')}
                activeOpacity={0.85}
              >
                <Text style={[styles.filterText, filter === 'live' && styles.filterTextActive]}>{`${t.mpFilterLive} (${counts.live})`}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.filterPill, filter === 'draft' && styles.filterPillActive]}
                onPress={() => setFilter('draft')}
                activeOpacity={0.85}
              >
                <Text style={[styles.filterText, filter === 'draft' && styles.filterTextActive]}>{`${t.badgeDraft} (${counts.draft})`}</Text>
              </TouchableOpacity>
            </View>

            {loadError ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorBannerText}>{loadError}</Text>
                <TouchableOpacity style={styles.errorRetryBtn} onPress={() => void loadAll()} activeOpacity={0.85}>
                  <Text style={styles.errorRetryText}>{t.mkRetry}</Text>
                </TouchableOpacity>
              </View>
            ) : null}

            {/* Listing cards */}
            <View style={styles.cardsList}>
              {filtered.map((item) => {
                const badge = badgeFor(item);
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[styles.card, selected?.id === item.id && styles.cardSelected]}
                    onPress={() => openDetail(item)}
                    activeOpacity={0.85}
                  >
                    <Image source={{ uri: item.image_url || CLEANED_IMAGE }} style={styles.cardImage} />
                    <View style={styles.cardText}>
                      <Text style={styles.cardTitle} numberOfLines={1}>{listingTitle(item, lang)}</Text>
                      <Text style={styles.cardPrice}>₹{item.price}</Text>
                      <View
                        style={[
                          styles.badge,
                          badge.variant === 'draft' && styles.badgeDraft,
                          badge.variant === 'published' && styles.badgePublished,
                          badge.variant === 'live' && styles.badgeLive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.badgeText,
                            badge.variant === 'draft' && styles.badgeTextDraft,
                            badge.variant === 'published' && styles.badgeTextPublished,
                            badge.variant === 'live' && styles.badgeTextLive,
                          ]}
                        >
                          {badge.label}
                        </Text>
                      </View>
                    </View>
                    <MaterialIcons name="chevron-right" size={24} color={COLORS.onSurfaceVariant} />
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        ) : (
          /* Detail view */
          <ScrollView contentContainerStyle={styles.scrollContent}>
            {selected && (
              <View style={styles.detailCard}>
                <Image source={{ uri: selected.image_url || CLEANED_IMAGE }} style={styles.detailImage} />
                <View style={styles.detailText}>
                  <View style={styles.detailHeader}>
                    <Text style={styles.detailTitle}>{listingTitle(selected, lang)}</Text>
                    <View
                      style={[
                        styles.badge,
                        badgeFor(selected).variant === 'draft' && styles.badgeDraft,
                        badgeFor(selected).variant === 'published' && styles.badgePublished,
                        badgeFor(selected).variant === 'live' && styles.badgeLive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.badgeText,
                          badgeFor(selected).variant === 'draft' && styles.badgeTextDraft,
                          badgeFor(selected).variant === 'published' && styles.badgeTextPublished,
                          badgeFor(selected).variant === 'live' && styles.badgeTextLive,
                        ]}
                      >
                        {badgeFor(selected).label}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.detailPrice}>₹{selected.price}</Text>
                  <Text style={styles.detailDesc}>{listingDescription(selected, lang)}</Text>
                </View>
                <View style={styles.detailActions}>
                  <TouchableOpacity style={styles.actionBtn} activeOpacity={0.85}>
                    <MaterialIcons name="edit" size={18} color={COLORS.onPrimary} />
                    <Text style={styles.actionBtnText}>{t.mpEdit}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.republishBtn]}
                    onPress={() => publish(selected)}
                    disabled={busyId === selected.id}
                    activeOpacity={0.85}
                  >
                    {busyId === selected.id ? (
                      <ActivityIndicator color={COLORS.onSecondaryContainer} size="small" />
                    ) : (
                      <>
                        <MaterialIcons
                          name={selected.local ? 'cloud-upload' : 'publish'}
                          size={18}
                          color={COLORS.onSecondaryContainer}
                        />
                        <Text style={styles.republishText}>
                          {selected.local ? t.mpUploadNow : t.mpRepublish}
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.deleteBtn]}
                    onPress={() => deleteItem(selected)}
                    activeOpacity={0.85}
                  >
                    <MaterialIcons name="delete" size={18} color={COLORS.onErrorContainer} />
                    <Text style={styles.deleteText}>{t.mpDeleteTitle}</Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.copyRow}>
                  <TouchableOpacity
                    style={styles.copyButton}
                    onPress={() => copyText(selected)}
                    activeOpacity={0.85}
                  >
                    <MaterialIcons name="content-copy" size={18} color={COLORS.onSecondaryContainer} />
                    <Text style={styles.copyButtonText}>{t.copyText}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </ScrollView>
        )}
      </View>

      {/* Bottom nav */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={goHome} activeOpacity={0.7}>
          <MaterialIcons name="home" size={24} color={COLORS.onSurfaceVariant} />
          <Text style={styles.navLabel}>{t.navHome}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItemActive} activeOpacity={0.7}>
          <MaterialIcons name="inventory-2" size={24} color={COLORS.primary} />
          <Text style={styles.navLabelActive}>{t.navMyListings}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => setHelpOpen(true)} activeOpacity={0.7}>
          <MaterialIcons name="help" size={24} color={COLORS.secondary} />
          <Text style={styles.navLabelHelp}>{t.helpVoice}</Text>
        </TouchableOpacity>
      </View>

      {/* Help modal */}
      <Modal visible={helpOpen} transparent animationType="slide" onRequestClose={() => setHelpOpen(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={styles.modalIcon}>
                <MaterialIcons name="volume-up" size={20} color={COLORS.onSecondaryContainer} />
              </View>
              <Text style={styles.modalTitle}>{t.helpTitle}</Text>
              <TouchableOpacity style={styles.modalClose} onPress={() => setHelpOpen(false)} activeOpacity={0.7}>
                <MaterialIcons name="close" size={24} color={COLORS.onSurface} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalSteps}>
              <Text style={styles.stepItem}>{t.mpHelpStep1}</Text>
              <Text style={styles.stepItem}>{t.mpHelpStep2}</Text>
              <Text style={styles.stepItem}>{t.mpHelpStep3}</Text>
            </View>
            <TouchableOpacity style={styles.modalButton} onPress={() => setHelpOpen(false)} activeOpacity={0.85}>
              <Text style={styles.modalButtonText}>{t.gotIt}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.surface },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.outlineVariant, backgroundColor: COLORS.surface },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandIcon: { width: 40, height: 40 },
  brandText: { fontSize: 20, fontWeight: '700', color: COLORS.onSurface },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconButton: { width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.surfaceContainerLowest, borderWidth: 1, borderColor: COLORS.outlineVariant, alignItems: 'center', justifyContent: 'center' },
  profileButton: { width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.primaryContainer, alignItems: 'center', justifyContent: 'center' },
  main: { flex: 1, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 80 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  pageTitle: { fontSize: 24, lineHeight: 30, fontWeight: '700', color: COLORS.onSurface },
  toggleButton: { minHeight: 44, paddingHorizontal: 16, borderRadius: 9999, backgroundColor: COLORS.secondaryContainer, borderWidth: 1, borderColor: COLORS.outlineVariant, alignItems: 'center', justifyContent: 'center' },
  toggleButtonText: { fontSize: 14, fontWeight: '700', color: COLORS.onSecondaryContainer },
  scrollContent: { gap: 12, paddingBottom: 16 },
  errorBanner: { backgroundColor: COLORS.errorContainer, borderRadius: 12, padding: 12, gap: 8 },
  errorBannerText: { fontSize: 14, fontWeight: '600', color: COLORS.onErrorContainer },
  errorRetryBtn: { alignSelf: 'flex-start', minHeight: 40, paddingHorizontal: 16, borderRadius: 10, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  errorRetryText: { fontSize: 14, fontWeight: '700', color: COLORS.onPrimary },
  filterRow: { flexDirection: 'row', gap: 8 },
  filterPill: { minHeight: 40, paddingHorizontal: 16, borderRadius: 9999, backgroundColor: COLORS.surfaceContainerLowest, borderWidth: 1, borderColor: COLORS.outlineVariant, alignItems: 'center', justifyContent: 'center' },
  filterPillActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterText: { fontSize: 14, fontWeight: '700', color: COLORS.onSurface },
  filterTextActive: { color: COLORS.onPrimary },
  cardsList: { gap: 8 },
  card: { backgroundColor: COLORS.surfaceContainerLowest, borderWidth: 1, borderColor: COLORS.outlineVariant, borderRadius: 12, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardSelected: { borderWidth: 2, borderColor: COLORS.primary },
  cardImage: { width: 80, height: 80, borderRadius: 8, backgroundColor: COLORS.surfaceContainerLow },
  cardText: { flex: 1, minWidth: 0, gap: 2 },
  cardTitle: { fontSize: 18, fontWeight: '700', color: COLORS.onSurface },
  cardPrice: { fontSize: 16, fontFamily: 'FiraCode_500Medium', fontWeight: '600', color: COLORS.primary },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 9999 },
  badgeDraft: { backgroundColor: COLORS.secondaryContainer },
  badgePublished: { backgroundColor: COLORS.successContainer },
  badgeLive: { backgroundColor: COLORS.successContainer },
  badgeText: { fontSize: 12, fontWeight: '700' },
  badgeTextDraft: { color: COLORS.onSecondaryContainer },
  badgeTextPublished: { color: COLORS.onSuccessContainer },
  badgeTextLive: { color: COLORS.onSuccessContainer },
  detailCard: { backgroundColor: COLORS.surfaceContainerLowest, borderWidth: 2, borderColor: COLORS.primary, borderRadius: 16, padding: 16, gap: 12 },
  detailImage: { width: '100%', height: 224, borderRadius: 8, backgroundColor: COLORS.surfaceContainerLowest, borderWidth: 1, borderColor: COLORS.outlineVariant },
  detailText: { gap: 4 },
  detailHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  detailTitle: { flex: 1, fontSize: 20, fontWeight: '700', color: COLORS.onSurface },
  detailPrice: { fontSize: 16, fontFamily: 'FiraCode_500Medium', fontWeight: '600', color: COLORS.primary },
  detailDesc: { fontSize: 16, color: COLORS.onSurfaceVariant },
  detailActions: { flexDirection: 'row', gap: 8 },
  actionBtn: { flex: 1, minHeight: 48, borderRadius: 12, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 4 },
  actionBtnText: { fontSize: 14, fontWeight: '700', color: COLORS.onPrimary },
  republishBtn: { backgroundColor: COLORS.secondaryContainer },
  republishText: { fontSize: 14, fontWeight: '700', color: COLORS.onSecondaryContainer },
  deleteBtn: { backgroundColor: COLORS.errorContainer },
  deleteText: { fontSize: 14, fontWeight: '700', color: COLORS.onErrorContainer },
  copyRow: { alignItems: 'center' },
  copyButton: { minHeight: 44, paddingHorizontal: 16, borderRadius: 8, backgroundColor: COLORS.secondaryContainer, borderWidth: 1, borderColor: COLORS.outlineVariant, flexDirection: 'row', alignItems: 'center', gap: 4 },
  copyButtonText: { fontSize: 14, fontWeight: '700', color: COLORS.onSecondaryContainer },
  bottomNav: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: COLORS.surfaceContainerLowest, borderTopWidth: 2, borderTopColor: COLORS.outlineVariant, paddingHorizontal: 8, paddingVertical: 4, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  navItem: { minHeight: 56, flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4, borderRadius: 12 },
  navItemActive: { minHeight: 56, flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4, borderRadius: 12, backgroundColor: COLORS.surfaceVariant },
  navLabel: { fontSize: 12, fontWeight: '700', color: COLORS.onSurfaceVariant },
  navLabelActive: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  navLabelHelp: { fontSize: 12, fontWeight: '700', color: COLORS.secondary },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end', padding: 16 },
  modalCard: { backgroundColor: COLORS.surfaceContainerLowest, borderWidth: 2, borderColor: COLORS.primary, borderRadius: 16, padding: 24, gap: 16 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  modalIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.secondaryContainer, alignItems: 'center', justifyContent: 'center' },
  modalTitle: { flex: 1, fontSize: 20, fontWeight: '700', color: COLORS.onSurface },
  modalClose: { width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.surfaceContainer, alignItems: 'center', justifyContent: 'center' },
  modalSteps: { gap: 8 },
  stepItem: { fontSize: 16, color: COLORS.onSurfaceVariant },
  modalButton: { width: '100%', minHeight: 56, borderRadius: 12, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  modalButtonText: { fontSize: 18, fontWeight: '700', color: COLORS.onPrimary },
});