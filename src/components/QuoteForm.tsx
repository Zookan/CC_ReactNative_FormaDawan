import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { sendQuote } from '../services/api';

interface QuoteFormProps {
  title: string;
  slug: string;
  customPrice: number;
}

type Feedback = { type: 'success' | 'error'; text: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function QuoteForm({ title, slug, customPrice }: QuoteFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const handleSubmit = async () => {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName || !trimmedEmail) {
      setFeedback({ type: 'error', text: 'Nom et e-mail sont requis.' });
      return;
    }

    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setFeedback({ type: 'error', text: 'Adresse e-mail invalide.' });
      return;
    }

    try {
      setSending(true);
      setFeedback(null);
      await sendQuote({
        name: trimmedName,
        email: trimmedEmail,
        message: message.trim(),
        trainingTitle: title,
        trainingSlug: slug,
        customPrice,
      });
      setName('');
      setEmail('');
      setMessage('');
      setFeedback({ type: 'success', text: 'Devis envoyé.' });
    } catch {
      setFeedback({
        type: 'error',
        text: 'Envoi impossible. Vérifiez que le proxy et MailHog sont lancés.',
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Demander un devis</Text>
      <Text style={styles.hint}>
        Formation : {title} — {customPrice} €
      </Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder="Nom"
        placeholderTextColor="#9ca3af"
        autoCapitalize="words"
      />
      <TextInput
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        placeholder="E-mail"
        placeholderTextColor="#9ca3af"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <TextInput
        style={[styles.input, styles.textarea]}
        value={message}
        onChangeText={setMessage}
        placeholder="Message (optionnel)"
        placeholderTextColor="#9ca3af"
        multiline
        numberOfLines={4}
        textAlignVertical="top"
      />
      <Pressable
        style={[styles.submitButton, sending && styles.submitButtonDisabled]}
        onPress={handleSubmit}
        disabled={sending}
      >
        <Text style={styles.submitButtonText}>
          {sending ? 'Envoi...' : 'Envoyer le devis'}
        </Text>
      </Pressable>
      {feedback && (
        <Text
          style={
            feedback.type === 'success' ? styles.feedbackSuccess : styles.feedbackError
          }
        >
          {feedback.text}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e3a5f',
    marginBottom: 8,
  },
  hint: {
    fontSize: 13,
    color: '#6b7280',
    marginBottom: 12,
  },
  input: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: '#111827',
    marginBottom: 10,
  },
  textarea: {
    minHeight: 96,
  },
  submitButton: {
    backgroundColor: '#2563eb',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  feedbackSuccess: {
    marginTop: 12,
    fontSize: 14,
    color: '#059669',
    fontWeight: '600',
  },
  feedbackError: {
    marginTop: 12,
    fontSize: 14,
    color: '#dc2626',
    fontWeight: '600',
  },
});
