/**
 * Composant MarkdownMath - Rendu hybride Markdown + Formules mathématiques
 *
 * ARCHITECTURE:
 * 1. Le contenu est pré-découpé en segments : texte markdown et blocs math
 * 2. Les blocs math ($$...$$) sont rendus par MathRenderer (Views)
 * 3. Les segments texte sont rendus par Markdown (Text uniquement)
 * 4. Les formules inline ($...$) dans le texte sont converties en unicode pur
 *
 * POURQUOI: react-native-markdown-display enveloppe les tokens texte dans <Text>.
 * On ne peut PAS imbriquer un <View> dans un <Text> en React Native.
 * Donc les blocs math (qui utilisent des Views pour les fractions) doivent
 * être rendus EN DEHORS du Markdown, comme des composants frères.
 */

import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import Markdown, { MarkdownIt } from 'react-native-markdown-display';
import { MathRenderer, toUnicode, toUnicodeInline } from './MathRenderer';

interface MarkdownMathProps {
  content: string;
  containerStyle?: ViewStyle;
  textStyle?: TextStyle;
  fontSize?: number;
  color?: string;
}

// Séparateur interne pour grouper les blocs $$ consécutifs.
const MATH_LINE_SEP = '\x01';

// ============================================
// DÉCOUPAGE EN SEGMENTS : markdown vs math blocks
// ============================================

type Segment =
  | { type: 'markdown'; content: string }
  | { type: 'math'; content: string };

/**
 * Découpe le contenu en segments alternant texte markdown et blocs math.
 * Les blocs $$ consécutifs sont fusionnés en un seul segment math.
 */
function splitIntoSegments(content: string): Segment[] {
  const lines = content.split('\n');
  const segments: Segment[] = [];
  let textLines: string[] = [];
  let mathGroup: string[] = [];

  const flushMath = () => {
    if (mathGroup.length > 0) {
      // Créer le contenu pour MathRenderer (format $$...$$ par ligne)
      const mathContent = mathGroup.map(f => `$$${f}$$`).join('\n');
      segments.push({ type: 'math', content: mathContent });
      mathGroup = [];
    }
  };

  const flushText = () => {
    if (textLines.length > 0) {
      const text = textLines.join('\n').trim();
      if (text) {
        segments.push({ type: 'markdown', content: text });
      }
      textLines = [];
    }
  };

  for (const line of lines) {
    const trimmed = line.trim();

    const isBlockMath = trimmed.startsWith('$$') && trimmed.endsWith('$$') && trimmed.length > 4;
    const isInlineMathLine = !isBlockMath && /^\$[^$]+\$$/.test(trimmed);

    if (isBlockMath) {
      flushText();
      mathGroup.push(trimmed.slice(2, -2).trim());
    } else if (isInlineMathLine) {
      flushText();
      mathGroup.push(trimmed.slice(1, -1).trim());
    } else {
      flushMath();
      textLines.push(line);
    }
  }

  flushMath();
  flushText();

  return segments;
}

// ============================================
// RENDU INLINE : convertit $...$ en unicode pur (Text-safe)
// ============================================

/**
 * Convertit les formules inline $...$ en unicode dans un texte.
 * Retourne un string pur, sans <View>, compatible avec <Text>.
 */
function inlineMathToUnicode(text: string): string {
  return text.replace(/\$([^$]+)\$/g, (_, formula) => toUnicodeInline(formula));
}

// ============================================
// COMPOSANT PRINCIPAL
// ============================================

export function MarkdownMath({
  content,
  containerStyle,
  textStyle,
  fontSize = 18,
  color = '#1e293b',
}: MarkdownMathProps) {
  if (!content?.trim()) return null;

  const segments = splitIntoSegments(content);

  const markdownIt = MarkdownIt({ typographer: true, linkify: true });

  const rules = {
    text: (node: any, children: any, parent: any, mdStyles: any) => {
      const textContent = node.content;
      // Convertir toutes les formules inline en unicode pur
      const rendered = textContent.includes('$')
        ? inlineMathToUnicode(textContent)
        : textContent;
      return (
        <Text key={node.key} style={[mdStyles.text, { fontSize, color, lineHeight: fontSize * 1.5 }, textStyle]}>
          {rendered}
        </Text>
      );
    },

    softbreak: (node: any) => (
      <Text key={node.key}>{'\n'}</Text>
    ),

    paragraph: (node: any, children: any, parent: any, mdStyles: any) => (
      <View key={node.key} style={mdStyles.paragraph}>
        {children}
      </View>
    ),

    heading1: (node: any, children: any, parent: any, mdStyles: any) => (
      <View key={node.key} style={mdStyles.headingContainer}>
        <Text style={[mdStyles.heading, { fontSize: fontSize + 8, color, fontWeight: 'bold' }]}>{children}</Text>
      </View>
    ),
    heading2: (node: any, children: any, parent: any, mdStyles: any) => (
      <View key={node.key} style={mdStyles.headingContainer}>
        <Text style={[mdStyles.heading, { fontSize: fontSize + 6, color, fontWeight: 'bold' }]}>{children}</Text>
      </View>
    ),
    heading3: (node: any, children: any, parent: any, mdStyles: any) => (
      <View key={node.key} style={mdStyles.headingContainer}>
        <Text style={[mdStyles.heading, { fontSize: fontSize + 4, color, fontWeight: 'bold' }]}>{children}</Text>
      </View>
    ),
    heading4: (node: any, children: any, parent: any, mdStyles: any) => (
      <View key={node.key} style={mdStyles.headingContainer}>
        <Text style={[mdStyles.heading, { fontSize: fontSize + 2, color, fontWeight: 'bold' }]}>{children}</Text>
      </View>
    ),
    heading5: (node: any, children: any, parent: any, mdStyles: any) => (
      <View key={node.key} style={mdStyles.headingContainer}>
        <Text style={[mdStyles.heading, { fontSize, color, fontWeight: 'bold' }]}>{children}</Text>
      </View>
    ),
    heading6: (node: any, children: any, parent: any, mdStyles: any) => (
      <View key={node.key} style={mdStyles.headingContainer}>
        <Text style={[mdStyles.heading, { fontSize: fontSize - 2, color, fontWeight: 'bold' }]}>{children}</Text>
      </View>
    ),

    bullet_list: (node: any, children: any, parent: any, mdStyles: any) => (
      <View key={node.key} style={mdStyles.list}>{children}</View>
    ),
    ordered_list: (node: any, children: any, parent: any, mdStyles: any) => (
      <View key={node.key} style={mdStyles.list}>{children}</View>
    ),
    list_item: (node: any, children: any, parent: any, mdStyles: any) => {
      const isOrdered = node.parentType === 'ordered_list';
      const idx = node.index || 0;
      return (
        <View key={node.key} style={mdStyles.listItem}>
          <Text style={[mdStyles.listItemBullet, { fontSize, color }]}>
            {isOrdered ? `${idx + 1}. ` : '• '}
          </Text>
          <View style={mdStyles.listItemContent}>{children}</View>
        </View>
      );
    },

    strong: (node: any, children: any) => (
      <Text key={node.key} style={{ fontWeight: 'bold' }}>{children}</Text>
    ),
    em: (node: any, children: any) => (
      <Text key={node.key} style={{ fontStyle: 'italic' }}>{children}</Text>
    ),

    code_inline: (node: any, children: any, parent: any, mdStyles: any) => (
      <Text key={node.key} style={[mdStyles.codeInline, { fontSize: fontSize - 2 }]}>
        {node.content}
      </Text>
    ),
    code_block: (node: any, children: any, parent: any, mdStyles: any) => (
      <View key={node.key} style={mdStyles.codeBlock}>
        <Text style={[mdStyles.codeBlockText, { fontSize: fontSize - 2 }]}>{node.content}</Text>
      </View>
    ),
    fence: (node: any, children: any, parent: any, mdStyles: any) => (
      <View key={node.key} style={mdStyles.codeBlock}>
        <Text style={[mdStyles.codeBlockText, { fontSize: fontSize - 2 }]}>{node.content}</Text>
      </View>
    ),

    blockquote: (node: any, children: any, parent: any, mdStyles: any) => (
      <View key={node.key} style={mdStyles.blockquote}>{children}</View>
    ),

    hr: (node: any) => <View key={node.key} style={{ height: 1, backgroundColor: '#cbd5e1', marginVertical: 12 }} />,

    link: (node: any, children: any, parent: any, mdStyles: any) => (
      <Text key={node.key} style={[mdStyles.link, { fontSize }]}>{children}</Text>
    ),
  };

  const markdownStyles = {
    text: {
      fontSize,
      color,
      lineHeight: fontSize * 1.5,
    },
    paragraph: {
      marginVertical: 2,
    },
    headingContainer: {
      marginVertical: 6,
    },
    heading: {
      marginBottom: 2,
    },
    list: {
      marginVertical: 4,
      paddingLeft: 8,
    },
    listItem: {
      flexDirection: 'row' as const,
      marginVertical: 3,
      paddingRight: 8,
    },
    listItemBullet: {
      width: 20,
      fontWeight: 'bold' as const,
    },
    listItemContent: {
      flex: 1,
      flexWrap: 'wrap' as const,
    },
    codeInline: {
      backgroundColor: 'rgba(99, 102, 241, 0.1)',
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 4,
      fontFamily: 'monospace',
      color: '#4338ca',
    },
    codeBlock: {
      backgroundColor: '#1e293b',
      padding: 12,
      borderRadius: 8,
      marginVertical: 6,
    },
    codeBlockText: {
      color: '#e2e8f0',
      fontFamily: 'monospace',
      lineHeight: 20,
    },
    blockquote: {
      borderLeftWidth: 4,
      borderLeftColor: '#6366f1',
      paddingLeft: 12,
      marginVertical: 6,
      backgroundColor: 'rgba(99, 102, 241, 0.05)',
      paddingVertical: 6,
      paddingRight: 12,
      borderRadius: 4,
    },
    hr: {
      height: 1,
      backgroundColor: '#cbd5e1',
      marginVertical: 12,
    },
    link: {
      color: '#6366f1',
      textDecorationLine: 'underline' as const,
    },
  };

  return (
    <View style={containerStyle}>
      {segments.map((segment, i) => {
        if (segment.type === 'math') {
          return (
            <MathRenderer
              key={i}
              content={segment.content}
              fontSize={fontSize}
              color={color}
            />
          );
        }

        return (
          <Markdown
            key={i}
            markdownit={markdownIt}
            rules={rules}
            style={markdownStyles}
          >
            {segment.content}
          </Markdown>
        );
      })}
    </View>
  );
}

export default MarkdownMath;
