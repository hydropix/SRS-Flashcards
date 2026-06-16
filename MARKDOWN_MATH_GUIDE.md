# Guide Markdown + LaTeX - Formules Mathématiques dans les FlashCards

## 🎉 Nouveau : Système Hybride Markdown + Math

Le projet utilise maintenant un système hybride qui combine :
- **Markdown** pour le formatage du texte (titres, listes, gras...)
- **MathRenderer** pour les formules LaTeX

## Règle n°1 : Les backslashes

Dans les fichiers TypeScript, chaque `\` LaTeX doit être écrit `\\`.

```typescript
// CORRECT - 2 backslashes dans le code source
question: `Calculer $\\frac{3}{4} + \\frac{5}{6}$`

// FAUX - 4 backslashes = formule cassée
question: `Calculer $\\\\frac{3}{4} + \\\frac{5}{6}$`

// FAUX - 1 backslash = JS interprète \f comme caractère spécial
question: `Calculer $\frac{3}{4} + \frac{5}{6}$`
```

**Pourquoi ?** JavaScript utilise `\` comme caractère d'échappement.
`\\frac` dans le code source → `\frac` à l'exécution → MathRenderer comprend.

## Délimiteurs mathématiques

| Syntaxe | Mode | Usage |
|---------|------|-------|
| `$...$` | Inline | Formule dans le texte |
| `$$...$$` | Block | Formule centrée, seule sur sa ligne |

```typescript
// Inline : dans une phrase (reste sur la même ligne)
question: `La formule $E = mc^2$ est célèbre.`

// Block : formule mise en valeur (centrée, saut de ligne)
explanation: `D'après Pythagore :
$$BC^2 = AB^2 + AC^2$$`
```

## Syntaxe Markdown supportée

### Titres
```markdown
# Titre principal (h1)
## Sous-titre (h2)
### Section (h3)
#### Sous-section (h4)
```

### Mise en forme du texte
```markdown
**texte en gras**
*texte en italique*
~~texte barré~~
`code inline`
```

### Listes
```markdown
- Élément 1
- Élément 2
  - Sous-élément
  - Sous-élément

1. Premier
2. Deuxième
3. Troisième
```

### Code
````markdown
```javascript
const x = 42;
```
````

### Citations
```markdown
> Citation importante
> sur plusieurs lignes
```

### Ligne horizontale
```markdown
---
```

### Liens
```markdown
[Texte du lien](https://example.com)
```

## Commandes LaTeX supportées (niveau Brevet)

### Fractions
```typescript
`$\\frac{a}{b}$`              // a/b avec barre de fraction
`$\\frac{x^2 + 1}{x - 1}$`   // fraction complexe
```

### Puissances et indices
```typescript
`$x^2$`         // x au carré
`$x^{10}$`      // exposant > 1 chiffre : accolades obligatoires
`$x_1$`         // indice simple
`$x_{i+1}$`     // indice complexe : accolades obligatoires
```

### Racines
```typescript
`$\\sqrt{25}$`       // racine carrée
`$\\sqrt[3]{27}$`    // racine cubique
```

### Trigonométrie
```typescript
`$\\cos(\\theta)$`   // cos(θ)
`$\\sin(\\alpha)$`   // sin(α)
`$\\tan(x)$`         // tan(x)
```

### Lettres grecques
```typescript
`$\\pi$`     // π
`$\\alpha$`  // α
`$\\beta$`   // β
`$\\gamma$`  // γ
`$\\theta$`  // θ
`$\\Delta$`  // Δ (majuscule)
`$\\Sigma$`  // Σ (majuscule)
```

### Opérateurs et symboles
```typescript
`$\\times$`       // × (multiplication)
`$\\cdot$`        // · (multiplication point)
`$\\div$`         // ÷
`$\\pm$`          // ±
`$\\leq$`         // ≤
`$\\geq$`         // ≥
`$\\neq$`         // ≠
`$\\approx$`      // ≈
`$\\infty$`       // ∞
`$\\in$`          // ∈
`$\\cup$`         // ∪
`$\\cap$`         // ∩
`$\\emptyset$`    // ∅
`$\\rightarrow$`  // →
`$\\Rightarrow$`  // ⇒
`$\\sum$`         // Σ
`$\\int$`         // ∫
`$\\partial$`     // ∂
```

### Accents
```typescript
`$\\vec{v}$`      // v⃗ (vecteur)
`$\\bar{x}$`      // x̄ (moyenne)
`$\\hat{x}$`      // x̂
```

### Texte dans une formule
```typescript
`$v = \\frac{d}{t} \\text{ où } d \\text{ est la distance}$`
```

## Exemples complets de cartes

### Exemple simple avec formule inline
```typescript
{
  id: 'math-fraction-add',
  deckId: 'math-fractions',
  question: `Calculer $\\frac{3}{4} + \\frac{5}{6}$`,
  answer: `$\\frac{3}{4} + \\frac{5}{6} = \\frac{19}{12}$`,
  explanation: `On cherche le dénominateur commun (12) :
$\\frac{3}{4} = \\frac{9}{12}$ et $\\frac{5}{6} = \\frac{10}{12}$`
}
```

### Exemple avec Markdown complet
```typescript
{
  id: 'math-pythagore',
  deckId: 'math-geometrie',
  question: `# Théorème de Pythagore

Dans un triangle rectangle avec :
- $AB = 3$ cm
- $AC = 4$ cm

**Question :** Quelle est la longueur de $BC$ ?`,

  answer: `$BC = 5$ cm`,
  
  explanation: `## Démonstration

D'après le théorème de Pythagore :
$$BC^2 = AB^2 + AC^2$$

Donc :
$$BC^2 = 3^2 + 4^2 = 9 + 16 = 25$$
$$BC = \\sqrt{25} = 5 \\text{ cm}$$

> **À retenir** : Dans un triangle rectangle, le carré de l'hypoténuse est égal à la somme des carrés des deux autres côtés.`
}
```

### Exemple avec puissances et étapes
```typescript
{
  id: 'math-puissances',
  deckId: 'math-arithmetique',
  question: `Simplifier l'expression :
$$2^5 \\times 2^3$$`,
  answer: `$$2^8 = 256$$`,
  explanation: `On utilise la propriété des puissances :
$$a^m \\times a^n = a^{m+n}$$

Donc :
$$2^5 \\times 2^3 = 2^{5+3} = 2^8 = 256$$

**Propriétés utiles :**
1. $(a^m)^n = a^{m \\times n}$
2. $a^m \\div a^n = a^{m-n}$
3. $a^{-n} = \\frac{1}{a^n}$`
}
```

## Checklist avant de soumettre une carte

1. ✅ Chaque commande LaTeX a exactement `\\` (pas `\`, pas `\\`)
2. ✅ Chaque `$` ouvrant a son `$` fermant
3. ✅ Chaque `$$` ouvrant a son `$$` fermant
4. ✅ Les accolades sont équilibrées : `{` et `}`
5. ✅ Les exposants/indices de plus d'un caractère sont entre accolades : `^{10}` pas `^10`
6. ✅ Les titres Markdown commencent bien par `#`
7. ✅ Les listes utilisent `-` ou `1.`

## Page de test

L'écran **Test Markdown + Math** (`src/screens/MathDebugScreen.tsx`) permet de vérifier le rendu des formules et du Markdown.

## Composants utilisés

| Composant | Fichier | Usage |
|-----------|---------|-------|
| `MarkdownMath` | `src/components/MarkdownMath.tsx` | Composant principal (Markdown + MathRenderer) |
| `MathRenderer` | `src/components/MathRenderer.tsx` | Rendu des formules LaTeX en Unicode |

### Import
```typescript
import { MarkdownMath } from '../components/MarkdownMath';

<MarkdownMath 
  content={card.question} 
  fontSize={20} 
  color="#1e293b" 
/>
```

## Fonctionnement technique

1. **Parsing Markdown** : `react-native-markdown-display` parse le contenu Markdown
2. **Détection des formules** : Dans chaque nœud de texte, on détecte `$...$` et `$$...$$`
3. **Rendu hybride** : 
   - Le Markdown est rendu avec des composants React Native natifs
   - Les formules sont rendues avec `MathRenderer` (conversion Unicode)
4. **Inline vs Block** :
   - `$...$` s'intègre dans le flux du texte (inline)
   - `$$...$$` crée un bloc centré avec fond coloré

## Référence

- [Documentation react-native-markdown-display](https://github.com/iamacup/react-native-markdown-display)
- [Documentation MATH_RENDERING_SOLUTION.md](./MATH_RENDERING_SOLUTION.md)
- [Éditeur KaTeX en ligne](https://katex.org/) (pour tester la syntaxe LaTeX)
