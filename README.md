<a name="playground" href="#find-the-cursor">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://github.com/joshrobertsv2/joshrobertsv2/raw/main/assets/hero-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="https://github.com/joshrobertsv2/joshrobertsv2/raw/main/assets/hero-light.svg">
    <img src="https://github.com/joshrobertsv2/joshrobertsv2/raw/main/assets/hero-dark.svg" width="100%" alt="A props playground for a component with the name JoshRoberts. A cursor changes the weight, the tracking, the dots and the theme of the wordmark JOSH ROBERTS. Then it resets them.">
  </picture>
</a>

### Hi, I am Josh.

I am a software engineer in Austin, Texas. I build web products with TypeScript and React. You can find me on [LinkedIn](https://www.linkedin.com/in/joshrobertsv2/).

I like to make things that people can play with, so this page has a game. The cursor above is a recording, because GitHub does not run JavaScript on a profile. The real cursor has the day off.

## Find the cursor

The cursor goes to three places around Austin today. Find the white arrow <a href="#find-the-cursor"><img src="https://github.com/joshrobertsv2/joshrobertsv2/raw/main/assets/cursor.svg" width="20" height="24" align="absmiddle" alt="the cursor"></a> in each picture.

- The arrow is small. Some of it can be behind other things.
- If you cannot find it, look for a movement. The arrow moves one time each 20 seconds.
- To see a picture at full size, click or tap it.
- Each page shows where the arrow was on the page before it.

**Morning.** The bluebonnets are in flower in the Hill Country. The cursor goes to look at them.

<a href="https://github.com/joshrobertsv2/joshrobertsv2/raw/main/assets/find-bluebonnets.svg"><img src="https://github.com/joshrobertsv2/joshrobertsv2/raw/main/assets/find-bluebonnets.svg" width="100%" alt="Page 1 of the game. A field of bluebonnets in the Texas Hill Country in the morning. There are an oak tree with a tire swing, a longhorn cow, a barn, a windmill, a hiker with a dog and butterflies. A white cursor arrow hides between the flowers."></a>

<details>
<summary>Found it? Turn the page.</summary>
<br>

<a href="https://github.com/joshrobertsv2/joshrobertsv2/raw/main/assets/found-bluebonnets.svg"><img src="https://github.com/joshrobertsv2/joshrobertsv2/raw/main/assets/found-bluebonnets.svg" width="100%" alt="The answer for page 1. A ring shows the cursor. It is behind a bluebonnet in the lower right part of the field."></a>

It was behind a flower.

**Afternoon.** The day is hot. The cursor goes to Barton Springs. The water there stays near 68&nbsp;°F all year.

<a href="https://github.com/joshrobertsv2/joshrobertsv2/raw/main/assets/find-springs.svg"><img src="https://github.com/joshrobertsv2/joshrobertsv2/raw/main/assets/find-springs.svg" width="100%" alt="Page 2 of the game. Barton Springs Pool from above on a hot afternoon. People swim, float on rings and lie on towels on the grass. A diver jumps from the board. A white cursor arrow hides in the pool."></a>

<details>
<summary>Found it? Turn the page.</summary>
<br>

<a href="https://github.com/joshrobertsv2/joshrobertsv2/raw/main/assets/found-springs.svg"><img src="https://github.com/joshrobertsv2/joshrobertsv2/raw/main/assets/found-springs.svg" width="100%" alt="The answer for page 2. A ring shows the cursor. It floats in the middle of the pool, and a white swim ring covers its tail."></a>

It was below a white swim ring.

**Sunset.** More than a million bats live below the bridge on Congress Avenue. At sunset they fly out to hunt. The cursor goes to watch. This time it does not stay in one place.

<a href="https://github.com/joshrobertsv2/joshrobertsv2/raw/main/assets/find-bats.svg"><img src="https://github.com/joshrobertsv2/joshrobertsv2/raw/main/assets/find-bats.svg" width="100%" alt="Page 3 of the game. Sunset at the bridge on Congress Avenue. A long stream of bats flies out from below the bridge, across the skyline and in front of a full moon. People watch from the bridge and from boats. A white cursor arrow is in the stream."></a>

<details>
<summary>Found it? Read the end.</summary>
<br>

<a href="https://github.com/joshrobertsv2/joshrobertsv2/raw/main/assets/found-bats.svg"><img src="https://github.com/joshrobertsv2/joshrobertsv2/raw/main/assets/found-bats.svg" width="100%" alt="The answer for page 3. A ring shows the cursor. It flies with the bats above the people on the bridge."></a>

It did not only watch. It flew with the bats.

**Night.** The cursor goes home. Tomorrow it works again in [the playground](#playground).

One more thing. Each picture also hides an animal: a jackrabbit in the bluebonnets, a salamander at Barton Springs and an armadillo near the bridge. No page shows where they are.

</details>

</details>

</details>

## Props

| Prop | Type | Default |
| :-- | :-- | :-- |
| `name` | `string` | `"Josh Roberts"` |
| `role` | `string` | `"Software engineer"` |
| `location` | `string` | `"Austin, Texas"` |
| `stack` | `string[]` | `["TypeScript", "React", "Next.js"]` |
| `linkedin` | `string` | [`"in/joshrobertsv2"`](https://www.linkedin.com/in/joshrobertsv2/) |
| `theme` | `string` | `"violet crown"` |

The playground has three themes: bluebonnet, barton springs and violet crown. Each theme is also one page of the game.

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
- Each picture is one SVG file with CSS keyframes inside.
- The pages of the game are HTML `<details>` elements, one inside the other.
- A Node script with no dependencies draws all the pictures. Read it in [`scripts/`](https://github.com/joshrobertsv2/joshrobertsv2/tree/main/scripts).
- Switch GitHub between light and dark. The playground follows.
- If you turn off motion in your system settings, you see still pictures.
