/**
 * Écran de debug pour tester les formules mathématiques
 * Utilise le système hybride Markdown + MathRenderer
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Platform,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { MarkdownMath } from '../components/MarkdownMath';
import { MathRenderer } from '../components/MathRenderer';

interface MathDebugScreenProps {
  navigation: any;
}

const TEST_EXAMPLES = [
  { 
    id: 1, 
    name: 'Fraction inline', 
    content: 'Calculer : $\\frac{3}{4} + \\frac{5}{6}$' 
  },
  { 
    id: 2, 
    name: 'Formule block', 
    content: '$$BC^2 = AB^2 + AC^2$$' 
  },
  { 
    id: 3, 
    name: 'Markdown + Math', 
    content: `# Théorème de Pythagore

Dans un triangle rectangle :
- $AB = 3$ cm
- $AC = 4$ cm

La formule est : $$BC^2 = AB^2 + AC^2$$` 
  },
  { 
    id: 4, 
    name: 'Liste + Formules', 
    content: `Calculer les expressions :
1. $\\frac{1}{2} + \\frac{1}{3}$
2. $\\sqrt{16} + \\sqrt{9}$
3. $x^2 + y^2$` 
  },
  { 
    id: 5, 
    name: 'Gras & Italique', 
    content: `La formule **$E = mc^2$** est due à *Einstein*.

$$E = \\frac{mc^2}{\\sqrt{1 - \\frac{v^2}{c^2}}}$$` 
  },
  { 
    id: 6, 
    name: 'Trigonométrie', 
    content: `Pour un angle $\\theta$ :
$$\\cos(\\theta) = \\frac{adj}{hyp}$$
et
$$\\sin(\\theta) = \\frac{opp}{hyp}$$` 
  },
  { 
    id: 7, 
    name: 'Puissances', 
    content: 'Propriétés : $a^m \\times a^n = a^{m+n}$ et $(a^m)^n = a^{m \\times n}$' 
  },
  { 
    id: 8, 
    name: 'Racines', 
    content: '$$\\sqrt{a} \\times \\sqrt{b} = \\sqrt{ab}$$ pour $a, b \\geq 0$' 
  },
  { 
    id: 9, 
    name: 'Grec', 
    content: 'Les angles : $\\alpha$, $\\beta$, $\\gamma$ et $\\theta$' 
  },
  { 
    id: 10, 
    name: 'Explication', 
    content: `## Solution

On utilise la formule :
$$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$

**Remarque** : Le discriminant est $\\Delta = b^2 - 4ac$` 
  },
];

export function MathDebugScreen({ navigation }: MathDebugScreenProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [showMarkdown, setShowMarkdown] = useState(true);
  const [showMathOnly, setShowMathOnly] = useState(false);

  const current = TEST_EXAMPLES[selectedIndex];

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#1e293b" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Test Markdown + Math</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Sélecteur */}
        <Text style={styles.sectionTitle}>📚 Exemples</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.selectorScroll}>
          {TEST_EXAMPLES.map((ex, idx) => (
            <TouchableOpacity
              key={ex.id}
              style={[styles.chip, selectedIndex === idx && styles.chipActive]}
              onPress={() => setSelectedIndex(idx)}
            >
              <Text style={[styles.chipText, selectedIndex === idx && styles.chipTextActive]}>
                {ex.id}. {ex.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Code source */}
        <Text style={styles.sectionTitle}>📝 Code source</Text>
        <View style={styles.codeBox}>
          <Text style={styles.codeText}>{current.content}</Text>
        </View>

        {/* Toggles */}
        <Text style={styles.sectionTitle}>🔧 Options d'affichage</Text>
        <View style={styles.toggleRow}>
          <TouchableOpacity 
            style={[styles.toggle, showMarkdown && styles.toggleActive]} 
            onPress={() => setShowMarkdown(!showMarkdown)}
          >
            <Text style={[styles.toggleText, showMarkdown && styles.toggleTextActive]}>
              Markdown + Math
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.toggle, showMathOnly && styles.toggleActiveGreen]} 
            onPress={() => setShowMathOnly(!showMathOnly)}
          >
            <Text style={[styles.toggleText, showMathOnly && styles.toggleTextActive]}>
              MathRenderer seul
            </Text>
          </TouchableOpacity>
        </View>

        {/* Résultats */}
        <Text style={styles.sectionTitle}>🎨 Rendu</Text>

        {showMarkdown && (
          <View style={styles.resultCard}>
            <View style={[styles.resultHeader, { backgroundColor: '#ede9fe' }]}>
              <MaterialCommunityIcons name="language-markdown" size={18} color="#7c3aed" />
              <Text style={styles.resultTitle}>MarkdownMath (hybride)</Text>
            </View>
            <View style={styles.resultContent}>
              <MarkdownMath content={current.content} fontSize={18} />
            </View>
          </View>
        )}

        {showMathOnly && (
          <View style={styles.resultCard}>
            <View style={[styles.resultHeader, { backgroundColor: '#d1fae5' }]}>
              <MaterialCommunityIcons name="calculator-variant" size={18} color="#059669" />
              <Text style={styles.resultTitle}>MathRenderer (formules seules)</Text>
            </View>
            <View style={styles.resultContent}>
              <MathRenderer content={current.content} fontSize={18} />
            </View>
          </View>
        )}

        {/* Info */}
        <View style={styles.infoCard}>
          <MaterialCommunityIcons name="information" size={20} color="#6366f1" />
          <Text style={styles.infoText}>
            Le système hybride combine Markdown (titres, listes, gras) avec le rendu 
            des formules mathématiques. Les formules $...$ s'intègrent inline et 
            $$...$$ en bloc centré.
          </Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#e0e5ec',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingBottom: 16,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#e0e5ec',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#a3b1c6',
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  scroll: {
    flex: 1,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748b',
    marginTop: 20,
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  selectorScroll: {
    maxHeight: 50,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#e0e5ec',
    borderRadius: 20,
    marginRight: 8,
    shadowColor: '#a3b1c6',
    shadowOffset: { width: 3, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  chipActive: {
    backgroundColor: '#6366f1',
    shadowColor: '#4f46e5',
  },
  chipText: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },
  chipTextActive: {
    color: '#fff',
  },
  codeBox: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 16,
  },
  codeText: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 13,
    color: '#e2e8f0',
    lineHeight: 20,
  },
  toggleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  toggle: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#e0e5ec',
    borderRadius: 10,
    shadowColor: '#a3b1c6',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  toggleActive: { backgroundColor: '#8b5cf6' },
  toggleActiveGreen: { backgroundColor: '#10b981' },
  toggleText: { fontSize: 13, color: '#64748b', fontWeight: '500' },
  toggleTextActive: { color: '#fff' },
  resultCard: {
    backgroundColor: '#e0e5ec',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#a3b1c6',
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  resultTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
  },
  resultContent: {
    padding: 16,
    backgroundColor: '#f8fafc',
    minHeight: 60,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 16,
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    borderRadius: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#6366f1',
    marginTop: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#4338ca',
    lineHeight: 20,
  },
});

export default MathDebugScreen;
