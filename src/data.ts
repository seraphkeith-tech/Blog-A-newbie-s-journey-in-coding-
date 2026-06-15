/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BlogPost } from './types';

export const PRELOADED_POSTS: BlogPost[] = [
  {
    id: 'html-css-struggles',
    title: 'The Box Model Crisis: Navigating HTML & CSS Floats to Tailwinds',
    excerpt: 'My initial steps into structural markup at Starehe Technical Training Institute, featuring erratic margins, floating layout crashes, and the design breakthrough that changed everything.',
    tags: ['HTML', 'CSS', 'Tailwind CSS', 'UI Design'],
    createdAt: '2026-06-05T08:00:00Z',
    likesCount: 24,
    content: `### The Dream and the Broken Layouts

My journey into software development began at **Starehe Technical Training Institute**, equipped with intense drive but absolute zero experience in web layouts. I still remember drafting my first portfolio landing page. 

In my mind, it was a sleek, modern portal with aligned cards and a floating sidebar. In reality, it was a catastrophic cascade of elements crashing into each other.

\`\`\`css
/* My early attempt at creating a sidebar layout using floats */
.sidebar {
  float: left;
  width: 30%;
  padding-left: 20px;
}
.main {
  float: right;
  width: 70%;
}
\`\`\`

Whenever the screen size shrank by a single pixel, the sidebar would plummet below the main content, leaving massive voids of white space. I spent sleepless nights adjusting margin percentages manually (e.g., \`margin-left: -13.4px;\`), only to watch it break completely on smartphones.

---

### Key Struggles I Encountered

1. **The Floats Trap**: Before modern Flexbox and Grid, tutorials were packed with float properties and complex \`.clearfix\` hacks that made layouts extremely fragile.
2. **Understanding responsive fluid design**: Embracing pixels instead of percentage margins, which resulted in horizontal scrollbars of doom.
3. **The CSS-Cascade Mind-Breeze**: Adjusting one selector only to discover that it accidentally altered elements on an entirely different screen.

---

### How I Overcame It and Mastered Layouts

To conquer this layout chaos, I instituted a rigorous study rule:
* **The Wireframe Pen-and-Paper First Rule**: I stopped writing code immediately. Instead, I sat down with a paper grid notebook, mapped components into crisp rectangular blocks, and sketched out exactly how they should collapse on a mobile grid.
* **Mastery of modern Flexbox and CSS Grid**: I ignored outdated float tutorials and practiced micro-layouts like navbars and bento cards strictly using modern Flex containers.
* **Transitioning to Tailwind Utility Layouts**: Adopting utility-first styling changed my workflow completely. It forced me to think in small, responsive primitives (e.g., \`flex flex-col md:flex-row gap-6 p-4\`). This eliminated the risk of globally leaking class names and allowed me to design beautiful, fluid interfaces in record time.

Today, responsive boxes and fluid sizing are second-nature. I design websites that snap cleanly into place on everything from watches to ultra-wide desktop monitors!`
  },
  {
    id: 'javascript-react-concurrence',
    title: 'Asynchronous Concurrency: Mastering React Closures and State Synchronization',
    excerpt: 'Taming the asynchronous event loop of JavaScript and resolving complex UI re-render traps and state closure conditions while engineering real-time responsive React components.',
    tags: ['JavaScript', 'React', 'TypeScript', 'State Management'],
    createdAt: '2026-06-06T10:30:00Z',
    likesCount: 38,
    content: `### Stepping Into JavaScript

Once I mastered structural styling, I wanted to build *interfaces that breathe*. That's when JavaScript entered my horizon. Yet, switching from static tags to dynamic script threads proved to be the steepest learning curve of my tenure at **Starehe Technical Training Institute**.

Initially, I struggled to grasp that JavaScript is **single-threaded** but handles tasks **asynchronously**. I would write code like this and wonder why data fetched from APIs was logged as \`undefined\`:

\`\`\`javascript
let blogData;
fetch('/api/posts').then(res => res.json()).then(data => {
  blogData = data;
});
console.log(blogData); // Outputs: undefined!
\`\`\`

---

### The React Shift: Re-renders and closures

Moving to React opened up massive modularity, but brought its own set of advanced struggles:
* **The "Infinite Loop of Death"**: Putting an fetch trigger inside component renders without a dependency array, triggering thousands of console errors and exceeding Firestore quotas.
* **Stale Closure Warnings**: Fetching real-time changes inside custom React effects, only to realise that the hook was using empty state variables captured during mounting.

---

### The Solutions That Structured My Mastery

To solve these asynchronous state management bottlenecks, I took structured steps:

1. **Deep Visualization of the Event Loop**: I studied how the Call Stack, Web APIs, Callback Queue, and Microtask Queue work. Separating Web API triggers from synchronous execution queues immediately cleared up the \`undefined\` data errors.
2. **Strict UseEffect Integrity Standards**: I learned to use primitive states inside hook dependency arrays, and always write clean-up functions (e.g., unsubscribing from Firestore real-time snapshots or aborting incomplete fetch calls) to prevent memory leaks.
3. **TypeScript Integration**: Bringing static typing into my codebases helped catch shape violations before my script execution ever hit the browser. For example, declaring clean interfaces like \`BlogPost\` and \`Comment\` ensures compiling blocks immediately warning me of typo-induced runtime crashes.

As a result, building highly robust, component-driven client systems is now my core engineering strength!`
  },
  {
    id: 'scaling-backends-database',
    title: 'Durable Enterprise Backends: Architecting Server Integrity with Express & Datastores',
    excerpt: 'Resolving connection pools, designing secure Attribute-Based Access Control and scaling content updates using Express, Node.js and real-time database listener models.',
    tags: ['Node.js', 'Express', 'Firebase', 'Relational DBs', 'Backends'],
    createdAt: '2026-06-07T14:15:00Z',
    likesCount: 42,
    content: `### Connecting Client to Server

A true software engineer does not stop at client interfaces. To create world-scale digital platforms, we must venture into backend web servers where data is processed, authenticated, and securely stored. 

My backend journey started with building custom **Node.js** servers using **Express**.

The freedom to handle raw HTTP requests, write custom middlewares, and connect databases was exciting. However, with that power came complex infrastructure hurdles.

---

### Major Struggles in Backend Design

* **Server Crash Epidemics**: A single rejected promise or uncaught database connection loss would crash the entire node server process for everyone worldwide.
* **Insecure Integrity**: Allowing client payloads to perform updates directly without validation gates—leading to unauthorized data overrides (the "Shadow Update" threat).
* **Sync Latency Bottlenecks**: Constantly querying database REST APIs in loops, leading to slow response times, massive server CPU load, and laggy UI updates.

---

### How I Overcame the Backend Challenges

I transformed my server-side approach by implementing professional backend reliability standards:

1. **Global Error Middleware Safeguards**: I structured Express code inside asynchronous wrapper methods, routing all errors into central error handling middlewares to prevent server crashes:
   \`\`\`typescript
   app.use((err, req, res, next) => {
     console.error(err.stack);
     res.status(500).json({ error: 'Internal Server Crash Prevented!' });
   });
   \`\`\`
2. **Implementing Declarative Validation (Middlewares & Database Rules)**: Rather than trusting browser parameters blindly, I implemented rigid schema checks. In Firestore schemas, I built **Zero-Trust Security Rules** verifying attributes, lengths, emails, and timestamp immutability at the database level.
3. **Embracing Real-Time Event Listeners**: Instead of polling the server every few seconds, I leveraged Firestore's native websocket \`onSnapshot\` connection. This enabled instantaneous data updates for all viewing clients simultaneously, facilitating seamless real-time collaborative editing with zero backend CPU overhead.

By deploying these server-authoritative guidelines, I build high-impact backend systems that scale seamlessly to support thousands of concurrent collaborators!`
  }
];
