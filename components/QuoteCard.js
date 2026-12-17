import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import GlowCard from './GlowCard';
import { getQuoteOfTheDay, getRandomQuote } from '../utils/api';

// This is the part where we show a quote of the day inside the glowing card
export default function QuoteCard({ compact = false, style }) {
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(true);

  // This is the part where we load today's quote when the card first appears
  useEffect(() => {
    let stillHere = true;
    getQuoteOfTheDay().then((result) => {
      if (stillHere) {
        setQuote(result);
        setLoading(false);
      }
    });
    return () => {
      stillHere = false;
    };
  }, []);

  // This is the part where the refresh button gets a new random quote
  const refresh = async () => {
    setLoading(true);
    const newQuote = await getRandomQuote();
    setQuote(newQuote);
    setLoading(false);
  };

  let labelText = 'Daily motivation';
  let quoteStyle = styles.quote;
  if (compact) {
    labelText = 'Quote of the day';
    quoteStyle = [styles.quote, styles.quoteCompact];
  }

  // This is the part where we show a spinner while loading, or the quote when it is ready
  let body;
  if (loading || !quote) {
    body = <ActivityIndicator color="#F5C04A" style={{ marginVertical: 14 }} />;
  } else {
    body = (
      <View>
        <Text style={quoteStyle}>“{quote.q}”</Text>
        <Text style={styles.author}>— {quote.a}</Text>
        {quote.fromApi && !compact ? (
          <Text style={styles.credit}>Quotes provided by ZenQuotes.io</Text>
        ) : null}
      </View>
    );
  }

  return (
    <GlowCard style={style}>
      {/* This is the part where the label and refresh button sit at the top */}
      <View style={styles.header}>
        <Text style={styles.label}>✨ {labelText}</Text>
        {!compact ? (
          <TouchableOpacity onPress={refresh} disabled={loading} hitSlop={10}>
            <Ionicons name="refresh" size={18} color="#9FCBAE" />
          </TouchableOpacity>
        ) : null}
      </View>

      {body}
    </GlowCard>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { color: '#9FCBAE', fontSize: 12, fontWeight: '800', letterSpacing: 0.5 },
  quote: { color: '#FFFFFF', fontSize: 17, fontWeight: '700', lineHeight: 24, marginTop: 10 },
  quoteCompact: { fontSize: 14, lineHeight: 20 },
  author: { color: '#F5C04A', fontSize: 13, fontWeight: '700', marginTop: 8 },
  credit: { color: '#6E9C7E', fontSize: 10, marginTop: 8 },
});
