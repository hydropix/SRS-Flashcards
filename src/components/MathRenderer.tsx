/**
 * Composant MathRenderer - Rendu des formules mathématiques
 *
 * RÈGLES:
 * - Blocs $$...$$ consécutifs groupés (style align)
 * - Formules centrées et contenues dans la largeur disponible
 * - Font size adaptatif basé sur la largeur du conteneur
 * - renderSimple exporté pour usage inline dans MarkdownMath
 */

import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle, LayoutChangeEvent, useWindowDimensions } from 'react-native';

interface MathRendererProps {
  content: string;
  containerStyle?: ViewStyle;
  style?: TextStyle;
  fontSize?: number;
  color?: string;
}

// ============================================
// ESTIMATION LARGEUR FORMULE → FONT SIZE ADAPTATIF
// ============================================

/**
 * Estime le nombre de "caractères visuels" d'une formule LaTeX.
 * Chaque commande LaTeX (\frac, \times, etc.) = ~1 symbole visible.
 * Les fractions comptent pour le max(numérateur, dénominateur) + quelques px.
 */
function estimateVisualLength(latex: string): number {
  let s = latex;

  // Extraire les fractions et compter le max des deux parties
  const fracRegex = /\\frac\{([^}]*)\}\{([^}]*)\}/g;
  let match;
  let fracTotal = 0;
  while ((match = fracRegex.exec(s)) !== null) {
    const numLen = estimateVisualLength(match[1]);
    const denLen = estimateVisualLength(match[2]);
    fracTotal += Math.max(numLen, denLen) + 1; // +1 pour les marges
  }
  s = s.replace(fracRegex, '');

  // Chaque commande LaTeX → 1 caractère visible
  s = s.replace(/\\sqrt(\[[^\]]*\])?\{[^}]*\}/g, 'XX'); // √(x) ≈ 2
  s = s.replace(/\\text\{([^}]*)\}/g, '$1');
  s = s.replace(/\\[a-zA-Z]+/g, 'X');
  // Les exposants/indices ne prennent pas de largeur supplémentaire
  s = s.replace(/\^(\{[^}]*\}|[a-zA-Z0-9])/g, '');
  s = s.replace(/_(\{[^}]*\}|[a-zA-Z0-9])/g, '');
  s = s.replace(/[{}\\]/g, '');
  s = s.replace(/\s+/g, ' ').trim();

  return s.length + fracTotal;
}

/**
 * Calcule le fontSize optimal pour qu'une formule tienne dans la largeur donnée.
 */
export function fitFontSize(latex: string, availableWidth: number, baseFontSize: number): number {
  if (availableWidth <= 0) return baseFontSize;

  const visualLen = estimateVisualLength(latex);
  // 0.5 = largeur moyenne d'un caractère proportionnel (pas monospace)
  const charWidth = baseFontSize * 0.5;
  const estimatedWidth = visualLen * charWidth;

  if (estimatedWidth <= availableWidth) return baseFontSize;

  const ratio = availableWidth / estimatedWidth;
  const adjusted = Math.floor(baseFontSize * ratio);
  // Plancher : ne jamais descendre sous 75% du fontSize de base
  return Math.max(adjusted, Math.round(baseFontSize * 0.75));
}

// ============================================
// COMPOSANT FRACTION
// ============================================

function Fraction({
  numerator,
  denominator,
  fontSize,
  color
}: {
  numerator: string;
  denominator: string;
  fontSize: number;
  color: string;
}) {
  return (
    <View style={styles.fraction}>
      <View style={styles.fractionPart}>
        <Text style={[styles.fractionText, { fontSize: fontSize * 0.9, color }]}>
          {renderSimple(numerator, fontSize * 0.9, color)}
        </Text>
      </View>
      <View style={[styles.bar, { backgroundColor: color }]} />
      <View style={styles.fractionPart}>
        <Text style={[styles.fractionText, { fontSize: fontSize * 0.9, color }]}>
          {renderSimple(denominator, fontSize * 0.9, color)}
        </Text>
      </View>
    </View>
  );
}

// ============================================
// RENDU SIMPLIFIÉ (exporté pour usage inline)
// ============================================

export function renderSimple(content: string, fontSize: number, color: string): React.ReactNode {
  const parts: Array<{ type: 'text' | 'frac'; text?: string; num?: string; den?: string }> = [];

  const fracRegex = /\\frac\{([^}]+)\}\{([^}]+)\}/g;
  let match;
  let lastIndex = 0;

  while ((match = fracRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: 'text', text: content.slice(lastIndex, match.index) });
    }
    parts.push({ type: 'frac', num: match[1], den: match[2] });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) {
    parts.push({ type: 'text', text: content.slice(lastIndex) });
  }

  if (parts.length === 0) {
    parts.push({ type: 'text', text: content });
  }

  return parts.map((part, i) => {
    if (part.type === 'frac' && part.num && part.den) {
      return (
        <Fraction
          key={i}
          numerator={part.num}
          denominator={part.den}
          fontSize={fontSize}
          color={color}
        />
      );
    }
    return (
      <Text key={i} style={{ fontSize, color, flexShrink: 1 }}>
        {toUnicode(part.text || '')}
      </Text>
    );
  });
}

// ============================================
// CONVERSION UNICODE
// ============================================

export function toUnicode(latex: string): string {
  return latex
    // Racines
    .replace(/\\sqrt\[3\]\{([^}]+)\}/g, '∛($1)')
    .replace(/\\sqrt\{([^}]+)\}/g, '√($1)')
    // Puissances
    .replace(/\^\{([^}]+)\}/g, (_, p1) => {
      const map: Record<string, string> = {
        '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵',
        '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
        'n': 'ⁿ', 'i': 'ⁱ', 'x': 'ˣ', 'y': 'ʸ',
        '+': '⁺', '-': '⁻', '=': '⁼'
      };
      return p1.split('').map((c: string) => map[c] || c).join('');
    })
    .replace(/\^([0-9])/g, (_, p1) => ['⁰','¹','²','³','⁴','⁵','⁶','⁷','⁸','⁹'][parseInt(p1)] || p1)
    .replace(/\^([a-zA-Z])/g, (_, p1) => {
      const supMap: Record<string, string> = {
        'n': 'ⁿ', 'i': 'ⁱ', 'x': 'ˣ', 'y': 'ʸ',
        'a': 'ᵃ', 'b': 'ᵇ', 'k': 'ᵏ', 'm': 'ᵐ', 'p': 'ᵖ',
      };
      return supMap[p1] || p1;
    })
    // Indices
    .replace(/_\{([^}]+)\}/g, (_, p1) => {
      const map: Record<string, string> = {
        '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅',
        '6': '₆', '7': '₇', '8': '₈', '9': '₉',
        'n': 'ₙ', 'i': 'ᵢ', 'j': 'ⱼ', 'k': 'ₖ'
      };
      return p1.split('').map((c: string) => map[c] || c).join('');
    })
    // Grec
    .replace(/\\alpha/g, 'α')
    .replace(/\\beta/g, 'β')
    .replace(/\\gamma/g, 'γ')
    .replace(/\\delta/g, 'δ')
    .replace(/\\theta/g, 'θ')
    .replace(/\\lambda/g, 'λ')
    .replace(/\\mu/g, 'μ')
    .replace(/\\pi/g, 'π')
    .replace(/\\sigma/g, 'σ')
    .replace(/\\phi/g, 'φ')
    .replace(/\\omega/g, 'ω')
    .replace(/\\Sigma/g, 'Σ')
    .replace(/\\Pi/g, 'Π')
    .replace(/\\Omega/g, 'Ω')
    .replace(/\\Delta/g, 'Δ')
    // Opérateurs
    .replace(/\\times/g, '×')
    .replace(/\\cdot/g, '·')
    .replace(/\\div/g, '÷')
    .replace(/\\pm/g, '±')
    .replace(/\\leq/g, '≤')
    .replace(/\\geq/g, '≥')
    .replace(/\\neq/g, '≠')
    .replace(/\\approx/g, '≈')
    .replace(/\\in/g, '∈')
    .replace(/\\cup/g, '∪')
    .replace(/\\cap/g, '∩')
    .replace(/\\emptyset/g, '∅')
    .replace(/\\infty/g, '∞')
    .replace(/\\rightarrow|\\to/g, '→')
    .replace(/\\Rightarrow/g, '⇒')
    .replace(/\\sum/g, 'Σ')
    .replace(/\\int/g, '∫')
    .replace(/\\partial/g, '∂')
    .replace(/\\angle/g, '∠')
    .replace(/\\perp/g, '⊥')
    // Fonctions
    .replace(/\\sin/g, 'sin')
    .replace(/\\cos/g, 'cos')
    .replace(/\\tan/g, 'tan')
    .replace(/\\log/g, 'log')
    .replace(/\\ln/g, 'ln')
    .replace(/\\lim/g, 'lim')
    // Accents
    .replace(/\\vec\{([^}]+)\}/g, '$1⃗')
    .replace(/\\bar\{([^}]+)\}/g, '$1̄')
    .replace(/\\hat\{([^}]+)\}/g, '$1̂')
    // Divers
    .replace(/\\text\{([^}]+)\}/g, '$1')
    .replace(/\\,/g, ' ')
    .replace(/\\dots|\\ldots/g, '...')
    .replace(/\\degree|\\circ/g, '°')
    .replace(/\\checkmark/g, '✓')
    // Nettoyage
    .replace(/\\[a-zA-Z]+/g, '')
    .replace(/[{}]/g, '')
    .replace(/\\/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Version inline-safe de toUnicode : convertit les fractions en a/b textuel.
 * Utilisé dans les contextes où seul <Text> est permis (pas de <View>).
 */
export function toUnicodeInline(latex: string): string {
  // Convertir \frac{a}{b} en a/b (récursif pour fractions imbriquées)
  let s = latex;
  // Boucle pour gérer les fractions imbriquées
  let prev = '';
  while (prev !== s) {
    prev = s;
    s = s.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, (_, num, den) => `(${num})/(${den})`);
  }
  return toUnicode(s);
}

// ============================================
// PARSER - SÉPARE TEXTE ET MATH, GROUPE LES BLOCS CONSÉCUTIFS
// ============================================

type ParsedLine =
  | { type: 'text'; value: string }
  | { type: 'math'; value: string }
  | { type: 'mathGroup'; values: string[] };

function parseLines(content: string): ParsedLine[] {
  const rawLines: Array<{ type: 'text' | 'math'; value: string }> = [];

  const inputLines = content.split('\n');

  for (const line of inputLines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    if (trimmed.startsWith('$$') && trimmed.endsWith('$$') && trimmed.length > 4) {
      rawLines.push({ type: 'math', value: trimmed.slice(2, -2).trim() });
    } else if (trimmed.startsWith('$') && trimmed.endsWith('$') && !trimmed.startsWith('$$')) {
      rawLines.push({ type: 'math', value: trimmed.slice(1, -1).trim() });
    } else {
      const parts = trimmed.split(/(\$[^$]+\$)/g);
      for (const part of parts) {
        if (!part) continue;
        if (part.startsWith('$') && part.endsWith('$')) {
          rawLines.push({ type: 'math', value: part.slice(1, -1).trim() });
        } else if (part.trim()) {
          rawLines.push({ type: 'text', value: part.trim() });
        }
      }
    }
  }

  const grouped: ParsedLine[] = [];
  let i = 0;
  while (i < rawLines.length) {
    if (rawLines[i].type === 'math') {
      const mathValues = [rawLines[i].value];
      while (i + 1 < rawLines.length && rawLines[i + 1].type === 'math') {
        i++;
        mathValues.push(rawLines[i].value);
      }
      if (mathValues.length === 1) {
        grouped.push({ type: 'math', value: mathValues[0] });
      } else {
        grouped.push({ type: 'mathGroup', values: mathValues });
      }
    } else {
      grouped.push({ type: 'text', value: rawLines[i].value });
    }
    i++;
  }

  return grouped;
}

// ============================================
// COMPOSANT PRINCIPAL
// ============================================

export function MathRenderer({
  content,
  containerStyle,
  style,
  fontSize = 20,
  color = '#1e293b',
}: MathRendererProps) {
  const [containerWidth, setContainerWidth] = useState(0);
  const { width: screenWidth } = useWindowDimensions();

  // Largeur disponible : mesurée si possible, sinon estimée depuis l'écran
  const availableWidth = containerWidth > 0 ? containerWidth : screenWidth - 80;

  const onLayout = useCallback((e: LayoutChangeEvent) => {
    setContainerWidth(e.nativeEvent.layout.width);
  }, []);

  if (!content?.trim()) return null;

  const lines = parseLines(content);

  return (
    <View style={[styles.container, containerStyle]} onLayout={onLayout}>
      {lines.map((line, index) => {
        const isLast = index === lines.length - 1;

        if (line.type === 'mathGroup') {
          return (
            <View key={index} style={[styles.mathGroupBox, !isLast && styles.marginBottom]}>
              {line.values.map((val, j) => {
                const fitted = fitFontSize(val, availableWidth - 16, fontSize);
                return (
                  <View
                    key={j}
                    style={[
                      styles.mathGroupLine,
                      j < line.values.length - 1 && styles.mathGroupLineGap,
                    ]}
                  >
                    {renderSimple(val, fitted, color)}
                  </View>
                );
              })}
            </View>
          );
        }

        if (line.type === 'math') {
          const fitted = fitFontSize(line.value, availableWidth - 16, fontSize);
          return (
            <View key={index} style={[styles.mathLine, !isLast && styles.marginBottom]}>
              {renderSimple(line.value, fitted, color)}
            </View>
          );
        }

        return (
          <View key={index} style={[styles.textLine, !isLast && styles.marginBottom]}>
            <Text style={[{ fontSize, color, lineHeight: fontSize * 1.4 }, style]}>
              {line.value}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  textLine: {
    width: '100%',
    alignItems: 'center',
  },
  mathLine: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingVertical: 5,
    paddingHorizontal: 4,
    backgroundColor: 'rgba(99, 102, 241, 0.05)',
    borderRadius: 8,
  },
  mathGroupBox: {
    width: '100%',
    alignItems: 'center',
    backgroundColor: 'rgba(99, 102, 241, 0.05)',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  mathGroupLine: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  mathGroupLineGap: {
    marginBottom: 6,
  },
  marginBottom: {
    marginBottom: 8,
  },
  fraction: {
    alignItems: 'center',
    marginHorizontal: 3,
    flexShrink: 1,
  },
  fractionPart: {
    paddingHorizontal: 3,
    minWidth: 16,
    alignItems: 'center',
  },
  fractionText: {
    textAlign: 'center',
    fontWeight: '500',
  },
  bar: {
    width: '100%',
    height: 1.5,
    marginVertical: 2,
    minWidth: 16,
  },
});

export default MathRenderer;
