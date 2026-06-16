# Solution de Rendu Markdown + Mathématiques pour DNB FlashCard

## 🎯 Solution Implémentée

Le projet utilise un **système hybride** combinant :
- **`react-native-markdown-display`** pour le formatage Markdown
- **`MathRenderer`** pour les formules LaTeX (conversion Unicode)

## ✅ Avantages

- ✅ **Ultra rapide** - rendu natif sans WebView
- ✅ **100% hors-ligne** - pas de dépendances réseau
- ✅ **Léger** - aucune librairie lourde
- ✅ **Formatage riche** - titres, listes, gras, italique, code...
- ✅ **Formules inline** - les `$...$` s'intègrent dans le texte
- ✅ **Formules block** - les `$$...$$` sont centrées avec fond

## 📁 Fichiers

- `src/components/MarkdownMath.tsx` - Composant principal hybride
- `src/components/MathRenderer.tsx` - Rendu des formules LaTeX

## 🔧 Utilisation

```tsx
import { MarkdownMath } from './src/components/MarkdownMath';

// Markdown avec formules inline
<MarkdownMath 
  content="# Pythagore

Dans un triangle rectangle :
- $AB = 3$ cm
- $AC = 4$ cm

$$BC^2 = AB^2 + AC^2$$"
  fontSize={18}
  color="#1e293b"
/>
```

## 📖 Syntaxe Markdown supportée

### Titres
```markdown
# Titre h1
## Titre h2
### Titre h3
```

### Mise en forme
```markdown
**gras**
*italique*
~~barré~~
`code`
```

### Listes
```markdown
- Élément
- Élément

1. Numéroté
2. Numéroté
```

### Code
````markdown
```javascript
const x = 42;
```
````

### Citations
```markdown
> Citation
```

## 📖 Syntaxe Math supportée

### Opérations de base
| LaTeX | Rendu |
|-------|-------|
| `$x + y$` | x + y |
| `$x \\times y$` | x × y |
| `$x \\cdot y$` | x · y |
| `$x \\div y$` | x ÷ y |
| `$\\pm x$` | ± x |

### Fractions
| LaTeX | Rendu |
|-------|-------|
| `$\\frac{a}{b}$` | a/b avec barre |
| `$\\frac{x^2}{2}$` | x²/2 avec barre |

### Puissances et indices
| LaTeX | Rendu |
|-------|-------|
| `$x^2$` | x² |
| `$x^{10}$` | x¹⁰ |
| `$x_n$` | xₙ |

### Racines
| LaTeX | Rendu |
|-------|-------|
| `$\\sqrt{x}$` | √(x) |
| `$\\sqrt[3]{x}$` | ∛(x) |

### Lettres grecques
| LaTeX | Rendu |
|-------|-------|
| `$\\alpha$` | α |
| `$\\beta$` | β |
| `$\\gamma$` | γ |
| `$\\pi$` | π |
| `$\\theta$` | θ |
| `$\\Sigma$` | Σ |
| `$\\Delta$` | Δ |
| `$\\Omega$` | Ω |

### Fonctions
| LaTeX | Rendu |
|-------|-------|
| `$\\sin x$` | sin x |
| `$\\cos x$` | cos x |
| `$\\tan x$` | tan x |
| `$\\log x$` | log x |
| `$\\ln x$` | ln x |

### Comparaisons
| LaTeX | Rendu |
|-------|-------|
| `$\\leq$` | ≤ |
| `$\\geq$` | ≥ |
| `$\\neq$` | ≠ |
| `$\\approx$` | ≈ |

### Ensembles
| LaTeX | Rendu |
|-------|-------|
| `$\\in$` | ∈ |
| `$\\cup$` | ∪ |
| `$\\cap$` | ∩ |
| `$\\emptyset$` | ∅ |
| `$\\infty$` | ∞ |

### Flèches
| LaTeX | Rendu |
|-------|-------|
| `$\\rightarrow$` | → |
| `$\\Rightarrow$` | ⇒ |
| `$\\leftrightarrow$` | ↔ |
| `$\\Leftrightarrow$` | ⇔ |

### Calcul
| LaTeX | Rendu |
|-------|-------|
| `$\\sum$` | Σ |
| `$\\int$` | ∫ |
| `$\\partial$` | ∂ |

### Accents
| LaTeX | Rendu |
|-------|-------|
| `$\\vec{v}$` | v⃗ |
| `$\\bar{x}$` | x̄ |
| `$\\hat{x}$` | x̂ |

## 📝 Exemple dans une carte

```typescript
{
  question: `# Théorème de Pythagore

Quelle est la longueur de l'hypoténuse dans un triangle rectangle avec :
- $AB = 3$ cm
- $AC = 4$ cm`,

  answer: `$BC = 5$ cm`,

  explanation: `## Solution

D'après le théorème de Pythagore :
$$BC^2 = AB^2 + AC^2$$

Donc :
$$BC = \\sqrt{3^2 + 4^2} = \\sqrt{25} = 5 \\text{ cm}`
}
```

## 🧪 Test

Utilisez la page **Test Markdown + Math** dans l'app pour tester le rendu.

## 📝 Notes

- Utilisez `$...$` pour les formules inline (dans le texte)
- Utilisez `$$...$$` pour les formules en bloc (centrées)
- Les formules inline ne créent plus de saut de ligne
- Le Markdown classique fonctionne normalement
- Les commandes LaTeX non reconnues sont ignorées

## 📊 Statistiques

- **Syntaxe Markdown** : titres, listes, gras, italique, code, citations...
- **Conversion Unicode** : supporte 50+ commandes LaTeX
- **Taille du bundle** : ~50KB pour le composant MarkdownMath
