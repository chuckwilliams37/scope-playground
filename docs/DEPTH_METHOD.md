# The DEPTH Method for Writing Prompts

> Source: r/PromptEngineering  
> Use this when crafting prompts for agents, sub-agents, or any task that benefits from structured instruction.

---

## D — Define Multiple Perspectives

Instead of a single generic instruction, assign explicit expert roles.

**Weak:** "Write a marketing email"

**Strong:** "You are three experts: a behavioral psychologist, a direct response copywriter, and a data analyst. Collaborate to write..."

---

## E — Establish Success Metrics

Replace vague quality bars with measurable outcomes.

**Weak:** "Make it good"

**Strong:** "Optimize for 40% open rate, 12% CTR, include 3 psychological triggers"

---

## P — Provide Context Layers

Stack audience, product, history, and constraints — not just "for my business."

**Weak:** "For my business"

**Strong:** "Context: B2B SaaS, $200/mo product, targeting overworked founders, previous emails got 20% opens"

---

## T — Task Breakdown

Decompose into numbered steps. Never leave execution as one blob.

**Weak:** "Create campaign"

**Strong:** "Step 1: Identify pain points. Step 2: Create hook. Step 3: Build value. Step 4: Soft CTA"

---

## H — Human Feedback Loop

Do not accept first output. Self-critique, flag uncertainty, iterate.

**Weak:** Accept first output

**Strong:** "Rate your response 1-10 on clarity, persuasion, actionability, and factual accuracy. For anything below 8, improve it. If you made any factual claims you're not completely certain about, flag them as UNCERTAIN and explain why. Then provide enhanced version."

---

## Sample Prompt

```
You are three experts working together:
1. A neuroscientist who understands attention
2. A viral content creator with 10M followers
3. A conversion optimizer from a Fortune 500

Context: Creating LinkedIn posts for AI consultants
Audience: CEOs scared of being left behind by AI
Previous posts: 2% engagement (need 10%+)

Task: Create post about ChatGPT enhancing productivity
Step 1: Hook that stops scrolling
Step 2: Story they relate to
Step 3: Actionable insight
Step 4: Engaging question

Format: 200 words max, grade 6 reading level
After writing: Score yourself and improve
```

---

## Applying DEPTH to Code Agents

When spawning sub-tasks or looping on implementation:

| Letter | Agent adaptation |
|--------|------------------|
| **D** | Name perspectives: e.g., Convex backend engineer, Chuck UX reviewer, security auditor |
| **E** | Cite acceptance criteria from testStrategy, Lighthouse budgets, lint zero |
| **P** | Point to repo files: `planning/FACTS.json`, schema, existing components to reuse |
| **T** | Use numbered steps from `IMPLEMENTATION_PLAN.md` sub-tasks |
| **H** | Self-score output 1-10; flag UNCERTAIN claims; revise before Handoff |

See also: `planning/AGENT_ONE_SHOT_PROMPT.md`
