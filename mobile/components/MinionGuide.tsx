import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import type { ScrollViewInstance } from 'react-native';
import { AudioModule, setAudioModeAsync, useAudioRecorder } from 'expo-audio';

import { getAppLanguage, subscribeAppLanguage } from '../utils/languageStore';
import { splitWakeWord } from '../utils/wakeWord';
import { useRole } from '../utils/roleStore';
import { getMinionUi, getTip, getTour } from '../utils/minionI18n';
import { speakMinion, stopMinionSpeech } from '../utils/minionSpeech';
import { askMinion, transcribeGenieAudio, type GuideProduct } from '../utils/minionApi';
import { useProfileName, loadProfileName } from '../utils/profileStore';
import { buildWakeReply } from '../utils/genieGreeting';
import { detectGenieAction } from '../utils/genieCommands';
import { useMinionStore } from '../utils/minionStore';
import { toGuideProduct } from '../utils/listingText';

type Msg = { role: 'user' | 'minion'; text: string };

const COLORS = {
  primary: '#005454',
  onPrimary: '#FFFFFF',
  secondaryContainer: '#FD9839',
  onSecondaryContainer: '#181C1C',
  surface: '#F7FAF9',
  surfaceContainerLowest: '#FFFFFF',
  surfaceVariant: '#DAE5E4',
  onSurface: '#181C1C',
  onSurfaceVariant: '#3E4948',
  outlineVariant: '#BEC9C8',
  yellow: '#FFE234',
  yellowDark: '#FFC90E',
};

// Page names that the backend prompt expects, same as the web app.
const PAGE_BY_ROUTE: Record<string, string> = {
  Home: '/home',
  Snap: '/snap',
  Speak: '/speak',
  Price: '/price',
  Review: '/review',
  Publish: '/publish',
  MyProducts: '/my-products',
  OrdersTracking: '/orders',
  Marketplace: '/marketplace',
};

function MinionAvatar({ size = 48 }: { size?: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: COLORS.yellow,
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* Goggles */}
      <View
        style={{
          position: 'absolute',
          top: size * 0.22,
          left: size * 0.18,
          right: size * 0.18,
          height: size * 0.28,
          backgroundColor: '#3a3a3a',
          borderRadius: size * 0.14,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-around',
          paddingHorizontal: 4,
        }}
      >
        <View
          style={{
            width: size * 0.22,
            height: size * 0.22,
            borderRadius: size * 0.11,
            backgroundColor: '#fff',
            borderWidth: 2,
            borderColor: '#888',
          }}
        />
        <View
          style={{
            width: size * 0.22,
            height: size * 0.22,
            borderRadius: size * 0.11,
            backgroundColor: '#fff',
            borderWidth: 2,
            borderColor: '#888',
          }}
        />
      </View>
      {/* Smile */}
      <View
        style={{
          position: 'absolute',
          bottom: size * 0.24,
          width: size * 0.34,
          height: size * 0.12,
          borderBottomWidth: 3,
          borderColor: '#7a5a00',
          borderBottomLeftRadius: 20,
          borderBottomRightRadius: 20,
        }}
      />
      {/* Blue overalls */}
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: size * 0.28,
          backgroundColor: '#2b6cb0',
          borderBottomLeftRadius: size / 2,
          borderBottomRightRadius: size / 2,
        }}
      />
    </View>
  );
}

type Props = {
  routeName?: string;
  onNavigate?: (routeName: string) => void;
};

export default function MinionGuide({ routeName, onNavigate }: Props) {
  const role = useRole();
  const profileName = useProfileName();
  const minionStore = useMinionStore();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [tourIndex, setTourIndex] = useState<number | null>(null);

  // Record in a format every phone supports. Whisper accepts m4a (AAC) on the phone.
  const recorder = useAudioRecorder({
    extension: '.m4a',
    sampleRate: 16000,
    numberOfChannels: 1,
    bitRate: 128000,
    android: { outputFormat: 'mpeg4', audioEncoder: 'aac' },
    ios: {
      outputFormat: 'aac ',
      audioQuality: 96,
      linearPCMBitDepth: 16,
      linearPCMIsBigEndian: false,
      linearPCMIsFloat: false,
    },
    web: { mimeType: 'audio/webm', bitsPerSecond: 128000 },
  });

  const scrollRef = useRef<ScrollViewInstance>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTipKey = useRef('');
  const tourActiveRef = useRef(false);

  const lang = useSyncExternalStore(subscribeAppLanguage, getAppLanguage) || 'en';
  const ui = getMinionUi(lang);
  const tip = getTip(lang, routeName || '');
  const tourSteps = getTour(lang);
  const page = PAGE_BY_ROUTE[routeName || ''] || routeName || 'general';
  // The shop and product pages are buyer screens, even when a seller opens them.
  const isBuyerSurface = routeName === 'Marketplace' || routeName === 'ProductDetail';
  // A buyer also keeps buyer mode in the cart, checkout, orders and profile.
  const isBuyerRoleScreen =
    role === 'buyer' &&
    (routeName === 'ShoppingCart' || routeName === 'Checkout' || routeName === 'OrdersTracking' || routeName === 'Profile');
  const mode: 'seller' | 'buyer' = isBuyerSurface || isBuyerRoleScreen ? 'buyer' : 'seller';
  // Hide Genie only on the first-run and login screens.
  const HIDE_ROUTES = ['Language', 'Welcome', 'Auth', 'BuyerAuth', 'ProfileSetup', 'ScreenPreview'];
  const hideGuide = HIDE_ROUTES.includes(routeName || '');
  const buyerProduct =
    mode === 'buyer' && routeName === 'ProductDetail'
      ? toGuideProduct(minionStore.product, lang)
      : undefined;
  const buyerCatalog: GuideProduct[] =
    mode === 'buyer' && page === '/marketplace'
      ? (minionStore.listings
          .slice(0, 12)
          .map((item) => toGuideProduct(item, lang))
          .filter(Boolean) as GuideProduct[])
      : [];

  const say = useCallback(
    (text: string) => {
      if (!voiceOn) return;
      setSpeaking(true);
      void speakMinion(text, lang);
      const ms = Math.min(12000, Math.max(2000, text.length * 60));
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setSpeaking(false), ms);
    },
    [voiceOn, lang],
  );

  // Stop speech when the widget goes away.
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      stopMinionSpeech();
    };
  }, []);

  // Load the profile name so Genie can greet the user by name.
  useEffect(() => {
    void loadProfileName();
  }, []);

  // Show and speak the tip for the current screen (sellers only).
  useEffect(() => {
    if (mode !== 'seller' || role !== 'seller') return;
    if (tourActiveRef.current) return;
    if (!tip) return;
    const key = `${lang}|${routeName || ''}`;
    if (lastTipKey.current === key) return;
    lastTipKey.current = key;
    setMsgs([{ role: 'minion', text: tip }]);
    say(tip);
  }, [mode, role, tip, lang, routeName, say]);


  const send = async (override?: string) => {
    const raw = (override ?? input).trim();
    if (!raw || busy || transcribing) return;
    setInput('');
    const { called, question } = splitWakeWord(raw);
    if (called && !question) {
      // The user only called Genie, like "Hi Genie".
      const reply = buildWakeReply(lang, profileName, mode);
      setMsgs((m) => [...m, { role: 'user', text: raw }, { role: 'minion', text: reply }]);
      say(reply);
      return;
    }
    const q = question || raw;
    setMsgs((m) => [...m, { role: 'user', text: raw }]);
    // Simple commands like "new product" open the right screen.
    const action = detectGenieAction(q, mode);
    if (action) {
      const text =
        action === 'Snap' ? ui.actionSnap : action === 'Marketplace' ? ui.actionMarket : ui.actionOrders;
      setMsgs((m) => [...m, { role: 'minion', text }]);
      say(text);
      onNavigate?.(action);
      return;
    }
    setBusy(true);
    try {
      const reply = await askMinion({
        question: q,
        page,
        language: lang,
        role: mode,
        user_name: profileName || undefined,
        product: buyerProduct,
        catalog: buyerCatalog.length ? buyerCatalog : undefined,
      });
      setMsgs((m) => [...m, { role: 'minion', text: reply.answer }]);
      say(reply.answer);
    } catch {
      setMsgs((m) => [...m, { role: 'minion', text: ui.error }]);
      say(ui.error);
    } finally {
      setBusy(false);
    }
  };

  const startListening = async () => {
    if (busy || transcribing) return;
    try {
      const status = await AudioModule.requestRecordingPermissionsAsync();
      if (!status.granted) {
        setMsgs((m) => [...m, { role: 'minion', text: ui.voiceError }]);
        say(ui.voiceError);
        return;
      }
      stopMinionSpeech();
      setSpeaking(false);
      await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      setListening(true);
    } catch {
      setListening(false);
      setMsgs((m) => [...m, { role: 'minion', text: ui.voiceError }]);
      say(ui.voiceError);
    }
  };

  const stopListening = async () => {
    setListening(false);
    try {
      await recorder.stop();
      const uri = recorder.uri;
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
      if (!uri) return;
      setTranscribing(true);
      const text = await transcribeGenieAudio(uri, lang);
      setTranscribing(false);
      if (text) {
        await send(text);
      } else {
        setMsgs((m) => [...m, { role: 'minion', text: ui.voiceError }]);
        say(ui.voiceError);
      }
    } catch {
      setTranscribing(false);
      setMsgs((m) => [...m, { role: 'minion', text: ui.voiceError }]);
      say(ui.voiceError);
    }
  };

  const speakStep = (index: number) => {
    const step = tourSteps[index];
    if (!step) return;
    if (step.route && step.route !== routeName) onNavigate?.(step.route);
    const text = `${step.title}. ${step.text}`;
    setMsgs((m) => [...m, { role: 'minion', text }]);
    say(text);
  };

  const startTour = () => {
    setOpen(true);
    tourActiveRef.current = true;
    setTourIndex(0);
    speakStep(0);
  };

  const nextStep = () => {
    if (tourIndex === null) return;
    if (tourIndex + 1 >= tourSteps.length) {
      tourActiveRef.current = false;
      setTourIndex(null);
      const msg = ui.tourComplete;
      setMsgs((m) => [...m, { role: 'minion', text: msg }]);
      say(msg);
      return;
    }
    const next = tourIndex + 1;
    setTourIndex(next);
    speakStep(next);
  };

  const endTour = () => {
    tourActiveRef.current = false;
    setTourIndex(null);
    stopMinionSpeech();
    setSpeaking(false);
  };

  const toggleVoice = () => {
    setVoiceOn((v) => {
      if (v) {
        stopMinionSpeech();
        setSpeaking(false);
      }
      return !v;
    });
  };

  const toggleOpen = () => {
    const next = !open;
    if (next && mode === 'buyer' && msgs.length === 0) {
      setMsgs([{ role: 'minion', text: ui.buyerOpening }]);
    }
    setOpen(next);
  };

  // Show Genie on every app screen for both roles.
  if (hideGuide) return null;

  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      {open && (
        <KeyboardAvoidingView
          pointerEvents="box-none"
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.panelWrap}
        >
          <View style={styles.panel}>
            {/* Header */}
            <View style={styles.header}>
              <MinionAvatar size={32} />
              <Text style={styles.headerTitle} numberOfLines={1}>
                {ui.title}
                {tourIndex !== null ? ` (${tourIndex + 1}/${tourSteps.length})` : ''}
              </Text>
              <TouchableOpacity
                onPress={toggleVoice}
                accessibilityLabel={voiceOn ? ui.muteVoice : ui.enableVoice}
                style={styles.headerBtn}
              >
                <MaterialIcons
                  name={voiceOn ? 'volume-up' : 'volume-off'}
                  size={20}
                  color={COLORS.onSurface}
                />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setOpen(false)}
                accessibilityLabel={ui.open}
                style={styles.headerBtn}
              >
                <MaterialIcons name="close" size={22} color={COLORS.onSurface} />
              </TouchableOpacity>
            </View>

            {/* Tour banner */}
            {mode === 'seller' && tourIndex !== null && tourSteps[tourIndex] && (
              <View style={styles.tourBanner}>
                <Text style={styles.tourTitle}>{tourSteps[tourIndex].title}</Text>
                <Text style={styles.tourText}>{tourSteps[tourIndex].text}</Text>
                <View style={styles.tourButtons}>
                  <TouchableOpacity onPress={nextStep} style={styles.tourNext}>
                    <Text style={styles.tourNextText}>
                      {tourIndex + 1 >= tourSteps.length ? ui.finish : ui.nextStep}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={endTour} style={styles.tourEnd}>
                    <Text style={styles.tourEndText}>{ui.endTour}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* Messages */}
            <ScrollView
              ref={scrollRef}
              style={styles.msgList}
              contentContainerStyle={styles.msgContent}
              onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
            >
              {msgs.map((m, i) => (
                <View
                  key={i}
                  style={[styles.bubble, m.role === 'user' ? styles.userBubble : styles.minionBubble]}
                >
                  <Text style={m.role === 'user' ? styles.userText : styles.minionText}>
                    {m.text}
                  </Text>
                </View>
              ))}
              {listening ? (
                <Text style={styles.thinking}>{ui.listening}</Text>
              ) : busy || transcribing ? (
                <Text style={styles.thinking}>{ui.thinking}</Text>
              ) : null}
            </ScrollView>

            {/* Start tour */}
            {mode === 'seller' && tourIndex === null && (
              <TouchableOpacity onPress={startTour} style={styles.startTourBtn}>
                <Text style={styles.startTourText}>{ui.startTour}</Text>
              </TouchableOpacity>
            )}

            {/* Input row */}
            <View style={styles.inputRow}>
              <TouchableOpacity
                onPress={() => (listening ? void stopListening() : void startListening())}
                disabled={busy || transcribing}
                style={[styles.micBtn, listening && styles.micBtnActive, (busy || transcribing) && styles.sendBtnDisabled]}
                accessibilityLabel={listening ? ui.micStop : ui.micStart}
              >
                <MaterialIcons
                  name={listening ? 'stop' : 'mic'}
                  size={20}
                  color={listening ? COLORS.onPrimary : COLORS.primary}
                />
              </TouchableOpacity>
              <TextInput
                style={styles.input}
                value={input}
                onChangeText={setInput}
                placeholder={mode === 'buyer' ? ui.buyerPlaceholder : ui.placeholder}
                placeholderTextColor={COLORS.onSurfaceVariant}
                onSubmitEditing={() => void send()}
                returnKeyType="send"
                editable={!busy && !transcribing}
              />
              <TouchableOpacity
                onPress={() => void send()}
                disabled={busy || transcribing}
                style={[styles.sendBtn, (busy || transcribing) && styles.sendBtnDisabled]}
                accessibilityLabel={ui.send}
              >
                <Text style={styles.sendText}>{ui.send}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      )}

      {/* Floating button */}
      <TouchableOpacity
        onPress={toggleOpen}
        activeOpacity={0.85}
        accessibilityLabel={ui.open}
        style={styles.fab}
      >
        <View style={[styles.fabInner, speaking && styles.fabSpeaking]}>
          <MinionAvatar size={56} />
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  panelWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
    paddingHorizontal: 12,
    paddingBottom: 84,
  },
  panel: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderRadius: 20,
    overflow: 'hidden',
    maxHeight: '72%',
    elevation: 14,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 18,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: COLORS.yellow,
  },
  headerTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  headerBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tourBanner: {
    backgroundColor: '#FFF7E0',
    borderBottomWidth: 1,
    borderBottomColor: '#F0E6C8',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  tourTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  tourText: {
    fontSize: 13,
    color: COLORS.onSurfaceVariant,
    marginTop: 3,
  },
  tourButtons: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  tourNext: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  tourNextText: {
    color: COLORS.onPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  tourEnd: {
    backgroundColor: '#EEEEEE',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  tourEndText: {
    color: COLORS.onSurface,
    fontSize: 13,
    fontWeight: '700',
  },
  msgList: {
    maxHeight: 240,
  },
  msgContent: {
    padding: 12,
    gap: 8,
  },
  bubble: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 12,
    maxWidth: '85%',
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: COLORS.primary,
  },
  minionBubble: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.surface,
  },
  userText: {
    color: COLORS.onPrimary,
    fontSize: 14,
  },
  minionText: {
    color: COLORS.onSurface,
    fontSize: 14,
  },
  thinking: {
    alignSelf: 'flex-start',
    fontSize: 12,
    color: '#888888',
  },
  startTourBtn: {
    marginHorizontal: 8,
    marginBottom: 8,
    backgroundColor: COLORS.secondaryContainer,
    borderRadius: 8,
    paddingVertical: 9,
    alignItems: 'center',
  },
  startTourText: {
    color: COLORS.onSecondaryContainer,
    fontWeight: '700',
    fontSize: 13,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 8,
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
  },
  input: {
    flex: 1,
    minHeight: 42,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    fontSize: 14,
    color: COLORS.onSurface,
    backgroundColor: COLORS.surfaceContainerLowest,
  },
  sendBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  micBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surfaceContainerLowest,
  },
  micBtnActive: {
    backgroundColor: '#BA1A1A',
    borderColor: '#BA1A1A',
  },
  sendBtnDisabled: {
    opacity: 0.5,
  },
  sendText: {
    color: COLORS.onPrimary,
    fontWeight: '700',
    fontSize: 14,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 84,
    width: 62,
    height: 62,
    borderRadius: 31,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabInner: {
    width: 62,
    height: 62,
    borderRadius: 31,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 8,
  },
  fabSpeaking: {
    borderWidth: 3,
    borderColor: COLORS.primary,
  },
});
