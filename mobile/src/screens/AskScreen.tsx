import React, { useState, useRef, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { sendChatMessage, ChatCitation } from '../services/api';

// ── Tracy assets ──────────────────────────────────────────────────────────────

const TRACY = {
  default:  require('../../assets/Tracy/tracy-default-1.png'),
  excited:  require('../../assets/Tracy/tracy-excited.png'),
  somber:   require('../../assets/Tracy/tracy-somber.png'),
  icon:     require('../../assets/Tracy/tracy-icon.png'),
};

type TracyMood = 'default' | 'excited' | 'somber';

function detectMood(text: string): TracyMood {
  const lower = text.toLowerCase();
  const somberWords = ['sin ', 'death', 'suffering', 'judgment', 'hell ', 'grief',
    'lament', 'crucifixion', 'persecution', 'martyrdom', 'damnation', 'fallen'];
  const excitedWords = ['resurrection', 'salvation', 'grace', 'eternal life', 'heaven',
    'glory', 'blessed', 'miracle', 'rejoice', 'triumph', 'victory', 'praise'];
  const s = somberWords.filter((w) => lower.includes(w)).length;
  const e = excitedWords.filter((w) => lower.includes(w)).length;
  if (e > s + 1) return 'excited';
  if (s > e + 1) return 'somber';
  return 'default';
}

// ── Perspectives ──────────────────────────────────────────────────────────────

const PERSPECTIVES: { label: string; slug: string }[] = [
  { label: 'Neutral',      slug: 'neutral' },
  { label: 'Reformed',     slug: 'pca' },
  { label: 'Catholic',     slug: 'roman-catholic' },
  { label: 'Anglican',     slug: 'episcopal' },
  { label: 'Baptist',      slug: 'baptist' },
  { label: 'Methodist',    slug: 'ame' },
  { label: 'Pentecostal',  slug: 'assemblies-of-god' },
  { label: 'Presbyterian', slug: 'pcusa' },
  { label: 'Non-denom',    slug: 'nondenominational-evangelical' },
];

const EXAMPLE_QUESTIONS = [
  'What do Reformed churches believe about predestination?',
  'How do Catholics and Protestants differ on the Eucharist?',
  'What is the difference between closed and open communion?',
  'Explain the Nicene Creed and who uses it',
  'How did the Reformation split Western Christianity?',
  'What is the Westminster Confession of Faith?',
];

// ── Message type ──────────────────────────────────────────────────────────────

interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  perspectiveLabel?: string;
  citations?: ChatCitation[];
  mood?: TracyMood;
  error?: boolean;
}

// ── Sub-components ────────────────────────────────────────────────────────────

function UserBubble({ text }: { text: string }) {
  return (
    <View style={styles.userRow}>
      <View style={styles.userBubble}>
        <Text style={styles.userText}>{text}</Text>
      </View>
    </View>
  );
}

function TracyBubble({ msg }: { msg: Message }) {
  const [citationsOpen, setCitationsOpen] = useState(false);

  const lines = msg.text.split('\n');
  const perspLine = lines[0].startsWith('Perspective:') ? lines[0] : null;
  const body = perspLine ? lines.slice(2).join('\n').trim() : msg.text;
  const mood = msg.mood ?? 'default';

  return (
    <View style={styles.tracyRow}>
      {/* Tracy avatar with mood */}
      <View style={styles.tracyAvatarWrap}>
        <Image source={TRACY[mood]} style={styles.tracyBubbleAvatar} resizeMode="contain" />
      </View>

      <View style={[styles.tracyBubble, msg.error && styles.errorBubble]}>
        {perspLine && (
          <View style={styles.perspBadge}>
            <Ionicons name="compass-outline" size={11} color="#e1a604" />
            <Text style={styles.perspBadgeText}>{perspLine.replace('Perspective: ', '')}</Text>
          </View>
        )}
        <Text style={styles.tracyText}>{body}</Text>

        {msg.citations && msg.citations.length > 0 && (
          <TouchableOpacity
            style={styles.citationsToggle}
            onPress={() => setCitationsOpen((o) => !o)}
            activeOpacity={0.7}
          >
            <Ionicons name="book-outline" size={12} color="#e1a604" />
            <Text style={styles.citationsToggleTxt}>
              {msg.citations.length} source{msg.citations.length !== 1 ? 's' : ''}
            </Text>
            <Ionicons
              name={citationsOpen ? 'chevron-up' : 'chevron-down'}
              size={12}
              color="rgba(225,166,4,0.6)"
            />
          </TouchableOpacity>
        )}

        {citationsOpen && msg.citations && (
          <View style={styles.citationsList}>
            {msg.citations.map((c, i) => (
              <View key={i} style={styles.citationItem}>
                <Text style={styles.citationTitle}>
                  [{i + 1}] {c.docTitle} — {c.sectionRef}
                </Text>
                <Text style={styles.citationSection}>{c.sectionTitle}</Text>
                <Text style={styles.citationSnippet} numberOfLines={3}>{c.snippet}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

function TypingIndicator() {
  return (
    <View style={styles.tracyRow}>
      <View style={styles.tracyAvatarWrap}>
        <Image source={TRACY.icon} style={styles.tracyBubbleAvatar} resizeMode="contain" />
      </View>
      <View style={styles.typingBubble}>
        <ActivityIndicator size="small" color="rgba(254,241,205,0.5)" />
        <Text style={styles.typingTxt}>Tracy is thinking…</Text>
      </View>
    </View>
  );
}

// ── Welcome state ─────────────────────────────────────────────────────────────

function WelcomeState({ onQuestion }: { onQuestion: (q: string) => void }) {
  return (
    <View style={styles.welcome}>
      <View style={styles.welcomeAvatarWrap}>
        <Image source={TRACY.default} style={styles.welcomeAvatar} resizeMode="contain" />
      </View>
      <Text style={styles.welcomeName}>Hi, I'm Tracy</Text>
      <Text style={styles.welcomeSub}>
        Ask me anything about Christian theology, denominations, sacraments, or church history — I'll answer from whichever perspective you choose.
      </Text>

      <Text style={styles.examplesLabel}>EXAMPLE QUESTIONS</Text>
      {EXAMPLE_QUESTIONS.map((q) => (
        <TouchableOpacity
          key={q}
          style={styles.exampleCard}
          onPress={() => onQuestion(q)}
          activeOpacity={0.7}
        >
          <Text style={styles.exampleTxt}>{q}</Text>
          <Ionicons name="arrow-forward" size={13} color="rgba(254,241,205,0.25)" />
        </TouchableOpacity>
      ))}
    </View>
  );
}

// ── Main screen ───────────────────────────────────────────────────────────────

export default function AskScreen() {
  const [messages, setMessages]         = useState<Message[]>([]);
  const [input, setInput]               = useState('');
  const [perspectiveIdx, setPerspectiveIdx] = useState(0);
  const [loading, setLoading]           = useState(false);
  const [sessionId, setSessionId]       = useState<string | undefined>(undefined);
  const scrollRef = useRef<ScrollView>(null);

  const selectedPerspective = PERSPECTIVES[perspectiveIdx];
  const hasMessages = messages.length > 0;

  const sendMessage = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setInput('');
    const userMsg: Message = { id: Date.now().toString(), role: 'user', text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 50);

    try {
      const result = await sendChatMessage({
        question: trimmed,
        perspectiveSlug: selectedPerspective.slug,
        sessionId,
      });
      if (!sessionId) setSessionId(result.sessionId);

      const mood = detectMood(result.answer);
      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        text: result.answer,
        perspectiveLabel: result.perspectiveLabel,
        citations: result.citations,
        mood,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setMessages((prev) => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        text: "Sorry, I couldn't reach my sources right now. Check your connection and try again.",
        error: true,
        mood: 'somber',
      }]);
    } finally {
      setLoading(false);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [loading, selectedPerspective, sessionId]);

  function clearChat() {
    setMessages([]);
    setSessionId(undefined);
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        {/* ── Header ── */}
        {hasMessages ? (
          // Compact header when chatting
          <View style={styles.compactHeader}>
            <View style={styles.compactLeft}>
              <View style={styles.compactAvatarRing}>
                <Image source={TRACY.default} style={styles.compactAvatar} resizeMode="contain" />
              </View>
              <View>
                <Text style={styles.compactName}>Tracy</Text>
                <Text style={styles.compactSub}>Theological guide</Text>
              </View>
            </View>
            <TouchableOpacity onPress={clearChat} style={styles.clearBtn} hitSlop={12}>
              <Ionicons name="refresh-outline" size={18} color="rgba(254,241,205,0.4)" />
            </TouchableOpacity>
          </View>
        ) : (
          // Full header when idle
          <View style={styles.fullHeader}>
            <Text style={styles.headerTitle}>Ask Tracy</Text>
          </View>
        )}

        {/* ── Perspective chips ── */}
        <View style={styles.perspectiveWrapper}>
          <Text style={styles.perspectiveLabel}>TRACY ANSWERS FROM</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.perspectiveRow}
          >
            {PERSPECTIVES.map((p, i) => (
              <TouchableOpacity
                key={p.slug}
                style={[styles.chip, perspectiveIdx === i && styles.chipActive]}
                onPress={() => setPerspectiveIdx(i)}
                activeOpacity={0.75}
              >
                <Text style={[styles.chipTxt, perspectiveIdx === i && styles.chipTxtActive]}>
                  {p.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* ── Message list ── */}
        <ScrollView
          ref={scrollRef}
          style={styles.messageArea}
          contentContainerStyle={styles.messageContent}
          showsVerticalScrollIndicator={false}
          keyboardDismissMode="on-drag"
        >
          {!hasMessages && (
            <WelcomeState onQuestion={sendMessage} />
          )}

          {messages.map((msg) =>
            msg.role === 'user'
              ? <UserBubble key={msg.id} text={msg.text} />
              : <TracyBubble key={msg.id} msg={msg} />
          )}

          {loading && <TypingIndicator />}

          <View style={{ height: 8 }} />
        </ScrollView>

        {/* ── Input bar ── */}
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="Ask Tracy a question…"
            placeholderTextColor="rgba(254,241,205,0.3)"
            multiline
            maxLength={500}
            returnKeyType="send"
            onSubmitEditing={() => sendMessage(input)}
          />
          <TouchableOpacity
            style={[styles.sendBtn, (!input.trim() || loading) && styles.sendBtnDisabled]}
            onPress={() => sendMessage(input)}
            disabled={!input.trim() || loading}
            activeOpacity={0.75}
          >
            {loading
              ? <ActivityIndicator size="small" color="#04131a" />
              : <Ionicons name="arrow-up" size={18} color="#04131a" />
            }
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#04131a' },
  flex: { flex: 1 },

  // Full idle header
  fullHeader: {
    paddingHorizontal: 20,
    paddingTop: 6,
    paddingBottom: 10,
  },
  headerTitle: { color: '#fef1cd', fontSize: 22, fontWeight: '800' },

  // Compact chatting header
  compactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(254,241,205,0.07)',
  },
  compactLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  compactAvatarRing: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(254,241,205,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(225,166,4,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  compactAvatar: { width: 34, height: 34 },
  compactName: { color: '#fef1cd', fontSize: 15, fontWeight: '700' },
  compactSub: { color: 'rgba(254,241,205,0.4)', fontSize: 11 },
  clearBtn: { padding: 4 },

  // Perspective chips
  perspectiveWrapper: {
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(254,241,205,0.07)',
  },
  perspectiveLabel: {
    paddingHorizontal: 20,
    color: 'rgba(254,241,205,0.3)',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  perspectiveRow: { paddingHorizontal: 20, gap: 6 },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(254,241,205,0.18)',
    backgroundColor: 'rgba(254,241,205,0.04)',
  },
  chipActive: { backgroundColor: '#e1a604', borderColor: '#e1a604' },
  chipTxt: { color: 'rgba(254,241,205,0.65)', fontSize: 12, fontWeight: '600' },
  chipTxtActive: { color: '#04131a' },

  // Messages
  messageArea: { flex: 1 },
  messageContent: { paddingHorizontal: 16, paddingTop: 16 },

  // User bubble
  userRow: { alignItems: 'flex-end', marginBottom: 12 },
  userBubble: {
    backgroundColor: '#fef1cd',
    borderRadius: 18,
    borderBottomRightRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
    maxWidth: '80%',
  },
  userText: { color: '#04131a', fontSize: 14, lineHeight: 20 },

  // Tracy bubble
  tracyRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 14, gap: 8 },
  tracyAvatarWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(254,241,205,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(225,166,4,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    overflow: 'hidden',
  },
  tracyBubbleAvatar: { width: 30, height: 30 },
  tracyBubble: {
    flex: 1,
    backgroundColor: 'rgba(254,241,205,0.07)',
    borderRadius: 18,
    borderTopLeftRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(254,241,205,0.1)',
  },
  errorBubble: { borderColor: 'rgba(255,80,80,0.25)', backgroundColor: 'rgba(255,80,80,0.05)' },
  tracyText: { color: 'rgba(254,241,205,0.88)', fontSize: 14, lineHeight: 22 },

  // Typing indicator
  typingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(254,241,205,0.07)',
    borderRadius: 18,
    borderTopLeftRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(254,241,205,0.1)',
  },
  typingTxt: { color: 'rgba(254,241,205,0.4)', fontSize: 13, fontStyle: 'italic' },

  // Perspective badge
  perspBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(225,166,4,0.12)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  perspBadgeText: { color: '#e1a604', fontSize: 11, fontWeight: '700' },

  // Citations
  citationsToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: 'rgba(254,241,205,0.06)',
  },
  citationsToggleTxt: { flex: 1, color: '#e1a604', fontSize: 12, fontWeight: '600' },
  citationsList: { gap: 8, paddingTop: 4 },
  citationItem: {
    backgroundColor: 'rgba(254,241,205,0.04)',
    borderRadius: 8,
    padding: 10,
    gap: 2,
    borderWidth: 1,
    borderColor: 'rgba(225,166,4,0.15)',
  },
  citationTitle: { color: '#e1a604', fontSize: 11, fontWeight: '700' },
  citationSection: { color: 'rgba(254,241,205,0.5)', fontSize: 11, fontStyle: 'italic' },
  citationSnippet: { color: 'rgba(254,241,205,0.55)', fontSize: 11, lineHeight: 16, marginTop: 2 },

  // Welcome state
  welcome: { paddingTop: 8, paddingBottom: 16, alignItems: 'center' },
  welcomeAvatarWrap: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(254,241,205,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(225,166,4,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    overflow: 'hidden',
  },
  welcomeAvatar: { width: 96, height: 96 },
  welcomeName: {
    color: '#fef1cd',
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 8,
  },
  welcomeSub: {
    color: 'rgba(254,241,205,0.5)',
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    paddingHorizontal: 12,
    marginBottom: 24,
  },
  examplesLabel: {
    alignSelf: 'flex-start',
    color: 'rgba(254,241,205,0.3)',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  exampleCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: 'rgba(254,241,205,0.04)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(254,241,205,0.07)',
    marginBottom: 6,
    gap: 10,
  },
  exampleTxt: { flex: 1, color: 'rgba(254,241,205,0.7)', fontSize: 13, lineHeight: 18 },

  // Input row
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(254,241,205,0.1)',
    backgroundColor: '#04131a',
  },
  input: {
    flex: 1,
    color: '#fef1cd',
    fontSize: 14,
    lineHeight: 20,
    backgroundColor: 'rgba(254,241,205,0.07)',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: 'rgba(254,241,205,0.12)',
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#fef1cd',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: { backgroundColor: 'rgba(254,241,205,0.2)' },
});
