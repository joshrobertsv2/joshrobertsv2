<a href="#props">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://github.com/joshrobertsv2/joshrobertsv2/raw/main/assets/hero-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="https://github.com/joshrobertsv2/joshrobertsv2/raw/main/assets/hero-light.svg">
    <img src="https://github.com/joshrobertsv2/joshrobertsv2/raw/main/assets/hero-dark.svg" width="100%" alt="A props playground for a component with the name JoshRoberts. A cursor changes the weight, the tracking, the dots and the theme of the wordmark JOSH ROBERTS. Then it resets them.">
  </picture>
</a>

### Hi, I am Josh.

I am a software engineer in Austin, Texas. I build web products with TypeScript and React. You can find me on [LinkedIn](https://www.linkedin.com/in/joshrobertsv2/).

I like to make things that people can play with. GitHub does not run JavaScript on a profile, so the playground above is a recording.

## Props

| Prop | Type | Default |
| :-- | :-- | :-- |
| `name` | `string` | `"Josh Roberts"` |
| `role` | `string` | `"Software engineer"` |
| `location` | `string` | `"Austin, Texas"` |
| `stack` | `string[]` | `["TypeScript", "React", "Next.js"]` |
| `linkedin` | `string` | [`"in/joshrobertsv2"`](https://www.linkedin.com/in/joshrobertsv2/) |
| `theme` | `string` | `"violet crown"` |

The playground has three themes. Their names come from Austin: bluebonnet, barton springs and violet crown.

<details>
<summary>Show code</summary>

```jsx
<JoshRoberts
  role="Software engineer"
  location="Austin, Texas"
  stack={['TypeScript', 'React', 'Next.js']}
  linkedin="in/joshrobertsv2"
  theme="violet crown"
/>
```

</details>

## How this page works

- It has no JavaScript and no external services.
- The playground is an SVG file with CSS keyframes inside.
- A Node script with no dependencies draws it. Read it in [`scripts/`](https://github.com/joshrobertsv2/joshrobertsv2/tree/main/scripts).
- Switch GitHub between light and dark. The playground follows.
- If you turn off motion in your system settings, you see a still picture.
