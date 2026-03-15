# Mastering Claude 3.7 — Complete Prompt Templates Guide

> Extracted from "Mastering Claude 3.7's Cognitive Potential" repository.
> Every prompt template, pattern, and example — organized by category with diagrams.

---

## Table of Contents

1. [Prompt Engineering Taxonomy](#1-prompt-engineering-taxonomy)
2. [The Six Core Frameworks](#2-the-six-core-frameworks)
3. [Framework 1 — General Instruction Pattern](#3-framework-1--general-instruction-pattern)
4. [Framework 2 — Step-by-Step Instruction Pattern](#4-framework-2--step-by-step-instruction-pattern)
5. [Framework 3 — N-Shot Prompting Pattern](#5-framework-3--n-shot-prompting-pattern)
6. [Framework 4 — Framework-Based Analysis Pattern](#6-framework-4--framework-based-analysis-pattern)
7. [Framework 5 — Outline-First Content Pattern](#7-framework-5--outline-first-content-pattern)
8. [Framework 6 — Hybrid Prompt Pattern](#8-framework-6--hybrid-prompt-pattern)
9. [Technical Problem-Solving Prompts](#9-technical-problem-solving-prompts)
10. [Business Analysis Prompts](#10-business-analysis-prompts)
11. [Content Generation Prompts](#11-content-generation-prompts)
12. [Content Refinement Prompts](#12-content-refinement-prompts)
13. [Technical Documentation Prompts](#13-technical-documentation-prompts)
14. [Business Report Prompts](#14-business-report-prompts)
15. [Narrative & Case Study Prompts](#15-narrative--case-study-prompts)
16. [Complexity Navigation Frameworks](#16-complexity-navigation-frameworks)
17. [Token Optimization Patterns](#17-token-optimization-patterns)
18. [Migration Patterns (3.5 → 3.7)](#18-migration-patterns-35--37)
19. [Tool Use & AWS Integration Prompts](#19-tool-use--aws-integration-prompts)
20. [Anti-Patterns to Avoid](#20-anti-patterns-to-avoid)
21. [Quick Reference Decision Table](#21-quick-reference-decision-table)

---

## 1. Prompt Engineering Taxonomy

```mermaid
mindmap
  root((Prompt Engineering<br/>for Claude 3.7))
    Core Frameworks
      General Instruction
      Step-by-Step
      N-Shot Prompting
      Framework-Based Analysis
      Outline-First Content
      Hybrid Prompt
    Domain Templates
      Technical Problem-Solving
        Debugging
        Code Generation
        Architecture Design
      Business Analysis
        SWOT
        Cost-Benefit
        Migration Assessment
      Content Generation
        Creative Brainstorming
        Technical Documentation
        Business Reports
        Narratives & Case Studies
    Meta-Patterns
      Token Optimization
      Complexity Classification
      Iterative Refinement
      Constraint-Based Reasoning
      Decomposition
    Migration
      CoT Removal
      Prompt Simplification
      Budget Calibration
```

---

## 2. The Six Core Frameworks

```mermaid
flowchart LR
    Start([New Task]) --> Q1{Is it complex?}
    Q1 -->|No| GI[General Instruction<br/>~80% of tasks]
    Q1 -->|Yes| Q2{Tried General<br/>first?}
    Q2 -->|No| GI
    Q2 -->|Yes, insufficient| Q3{What kind of task?}
    Q3 -->|Technical troubleshooting| SBS[Step-by-Step]
    Q3 -->|Need consistent methodology| NS[N-Shot Prompting]
    Q3 -->|Established framework exists| FBA[Framework-Based Analysis]
    Q3 -->|Long-form content| OFC[Outline-First Content]
    Q3 -->|Design + creative latitude| HP[Hybrid Prompt]

    style GI fill:#2d6a4f,color:#fff
    style SBS fill:#e76f51,color:#fff
    style NS fill:#264653,color:#fff
    style FBA fill:#e9c46a,color:#000
    style OFC fill:#2a9d8f,color:#fff
    style HP fill:#f4a261,color:#000
```

| # | Pattern | Use Frequency | Best For |
|---|---------|---------------|----------|
| 1 | General Instruction | ~80% | Default for all tasks |
| 2 | Step-by-Step | ~20% | Technical troubleshooting fallback |
| 3 | N-Shot Prompting | Variable | Consistent methodology across similar tasks |
| 4 | Framework-Based Analysis | Complex decisions | Established analytical frameworks |
| 5 | Outline-First Content | Long-form | Substantial content creation |
| 6 | Hybrid Prompt | Architecture/strategy | Complex design with creative latitude |

---

## 3. Framework 1 — General Instruction Pattern

> **The default. Start here for everything.** Recommended by Anthropic. Allows Claude to structure its own thinking process.

### How It Works

```mermaid
flowchart TD
    A[Context Setting<br/>"As an AWS Solutions Architect..."] --> B[Open-Ended Guidance<br/>"Think deeply about..."]
    B --> C[Problem Statement<br/>Specific question + constraints]
    C --> D[Depth Indicator<br/>"Consider security, scalability, cost..."]
    D --> E[Expected Output Format<br/>"Provide a recommendation with rationale"]

    style A fill:#264653,color:#fff
    style B fill:#2a9d8f,color:#fff
    style C fill:#e9c46a,color:#000
    style D fill:#f4a261,color:#000
    style E fill:#e76f51,color:#fff
```

### Template

```
[Context Setting: Role/domain/scenario]

[Open-Ended Guidance: "Think deeply about..." / "Consider multiple approaches to..."]

[Problem Statement: Specific question or challenge with all relevant details and constraints]

[Depth Indicator: List of dimensions to consider — e.g., security, scalability, cost]

[Expected Output Format: "Provide a recommendation with rationale"]
```

### Example — Disaster Recovery Strategy

```
As an AWS Solutions Architect, I need you to think deeply about an optimal
disaster recovery strategy for a financial services application.

The application processes payment transactions with a required SLA of 99.99%
availability, must comply with financial regulations in multiple regions,
and has an RTO of 15 minutes and RPO of 5 minutes.

In your analysis, consider regulatory compliance requirements, data replication
approaches, failover mechanisms, and cost implications of different
architectural options.

Provide a recommended architecture with justification for your choices,
including which AWS services you would use and how they would work together.
```

**Why it works:** The open-ended guidance ("think deeply") lets Claude structure its own reasoning chain. The depth indicator lists *what* to consider without dictating *how* to reason about it. Extended thinking uses the scratchpad to explore multiple DR strategies before converging on a recommendation.

---

## 4. Framework 2 — Step-by-Step Instruction Pattern

> **Secondary fallback.** Only use after General Instruction was tried and found insufficient. ~20% of interactions.

### How It Works

```mermaid
flowchart TD
    A[Try General Instruction First] --> B{Response<br/>sufficient?}
    B -->|Yes| Done([Use the response])
    B -->|No| C[Restate problem with context]
    C --> D[Add explicit numbered steps]
    D --> E[Define success criteria]

    style A fill:#2d6a4f,color:#fff
    style B fill:#e9c46a,color:#000
    style C fill:#e76f51,color:#fff
    style D fill:#e76f51,color:#fff
    style E fill:#e76f51,color:#fff
```

### Template — Phase 1: General First

```
[Describe the technical problem and its setup/configuration context].
Please think thoroughly about what might be causing [the issue]
and recommend potential solutions.
```

### Template — Phase 2: Step-by-Step Follow-up (if needed)

```
Thanks for that initial analysis. Let's approach this [problem] more systematically:

1. First, identify all potential [bottlenecks/causes] in [execution path/context].
   Consider [factor A], [factor B], [factor C], [factor D], and [factor E].
2. For each [bottleneck/cause], estimate the likelihood it's causing [the issue]
   based on [relevant limits/patterns].
3. Suggest specific [metrics/logs/tools] we should examine to confirm each cause.
4. Recommend targeted solutions for each likely [bottleneck/cause],
   with specific [configuration changes/actions].
5. Prioritize these recommendations based on [implementation ease]
   and [potential impact].
```

### Example — Lambda Timeout Troubleshooting

**Phase 1 (General):**
```
I have a Lambda function that keeps timing out during execution.
It processes JSON files from S3, transforms the data, and writes results
to DynamoDB. The function currently has a 5-minute timeout configuration.
Please think thoroughly about what might be causing these timeouts
and recommend potential solutions.
```

**Phase 2 (Step-by-Step, if Phase 1 was insufficient):**
```
Thanks for that initial analysis. Let's approach this Lambda timeout issue
more systematically:

1. First, identify all potential bottlenecks in this execution path.
   Consider cold starts, memory allocation, S3 read performance,
   transformation complexity, and DynamoDB write capacity.
2. For each bottleneck, estimate the likelihood it's causing our timeouts
   based on the service limits and common patterns.
3. Suggest specific CloudWatch metrics or logs we should examine
   to confirm each potential cause.
4. Recommend targeted solutions for each likely bottleneck,
   with specific AWS configuration changes.
5. Prioritize these recommendations based on implementation ease
   and potential impact.
```

---

## 5. Framework 3 — N-Shot Prompting Pattern

> **Teaching by example.** Show Claude how similar problems should be solved through worked examples, then let it apply the same reasoning to a new problem.

### How It Works

```mermaid
flowchart TD
    A["Task Description<br/>'I'll show you how to...'"] --> B["Example 1<br/>Problem → &lt;thinking&gt; → Solution"]
    B --> C["Example N (optional)<br/>Problem → &lt;thinking&gt; → Solution"]
    C --> D["New Problem<br/>'Now analyze this...'"]
    D --> E["Claude applies learned<br/>reasoning pattern"]

    style A fill:#264653,color:#fff
    style B fill:#2a9d8f,color:#fff
    style C fill:#2a9d8f,color:#fff
    style D fill:#e9c46a,color:#000
    style E fill:#f4a261,color:#000
```

### Template

```
I'll show you how to [type of analysis], then I'd like you to analyze
a new scenario using the same approach.

Example 1:
Problem: [Example problem statement]

<thinking>
To analyze this [type of problem], I need to consider:
1. [Factor 1]
2. [Factor 2]
3. [Factor 3]
4. [Factor 4]
5. [Factor 5]
6. [Factor 6]
</thinking>

[Solution/Recommendation with rationale]

Now, analyze this new scenario:
Problem: [New problem statement to solve]
```

### Example — AWS Cost Optimization

```
I'll show you how to analyze AWS cost optimization opportunities,
then I'd like you to analyze a new scenario using the same approach.

Example 1:
Problem: A startup is running all workloads on EC2 On-Demand instances
with high monthly bills.

<thinking>
To analyze this cost optimization opportunity, I need to consider:
1. Current state: All workloads on EC2 On-Demand (most expensive option).
2. Workload characteristics: Are they consistent/predictable or variable/spiky?
3. Commitment options: Reserved Instances vs Savings Plans.
4. Alternative compute options: Spot Instances, Graviton-based instances.
5. Right-sizing opportunities: Are instances appropriately sized for workloads?
6. Implementation complexity: Engineering effort, testing needs, migration risks.
</thinking>

Recommendation: Implement a three-tier approach:
1. Purchase Compute Savings Plans for baseline capacity (up to 72% savings).
2. Use Spot Instances for batch processing tasks (up to 90% savings).
3. Right-size instances based on CloudWatch metrics to eliminate wasted capacity.

This approach should reduce monthly EC2 costs by approximately 60%
with minimal application changes.

Now, analyze this new scenario:
Problem: A media company is running a data analytics platform on
20 large r5.4xlarge instances (24/7 operation) and experiencing high costs.
```

**Why it works:** The `<thinking>` tags in the example make the reasoning process explicit. Claude internalizes the *underlying reasoning pattern* (not just surface structure) and applies it thoughtfully to the new problem.

---

## 6. Framework 4 — Framework-Based Analysis Pattern

> **Suggests established analytical frameworks** (SWOT, AWS 6 R's, etc.) without mandating rigid adherence. Balances structure with creative freedom.

### Template

```
As [role] supporting/advising [organization type], I'd like you to
thoroughly analyze [subject] and develop a comprehensive [strategy/analysis].

[Organization/scenario] has the following [assets/applications/components]:
- [Item 1]
- [Item 2]
- [Item 3]

In your analysis, consider:
- [Consideration 1]
- [Consideration 2]
- [Consideration 3]
- [Consideration 4]

The [Framework Name] with its [Framework Components] might be helpful
to structure your thinking, but feel free to use alternative approaches
if you see a better way to analyze this [subject].

Please explore multiple options for each [item/application] before
developing your final recommendation [roadmap/plan].
```

### Example — Retail Cloud Migration

```
As a cloud migration advisor supporting a retail company's digital
transformation, I'd like you to thoroughly analyze their application
landscape and develop a comprehensive migration strategy.

The company has the following key applications:
- E-commerce platform (custom-built, 10 years old, Java-based)
- Inventory management system (Oracle-based)
- CRM solution (Salesforce, heavily customized)
- Data warehouse (on-premises Hadoop cluster)
- Point-of-sale system (legacy .NET application)

In your analysis, consider:
- Business criticality and risk tolerance
- Technical complexity and interdependencies
- Skills available in the organization
- Timeline constraints (complete migration within 18 months)
- Future scalability requirements

The AWS Migration Evaluation Framework with its 6 R's (Rehost,
Replatform, Repurchase, Refactor, Retire, Retain) might be helpful
to structure your thinking, but feel free to use alternative approaches
if you see a better way to analyze this portfolio.

Please explore multiple options for each application before developing
your final recommendation roadmap.
```

**Key insight:** The phrase "might be helpful...but feel free to use alternative approaches" is deliberate — it presents the framework as a tool, not a mandate, unlocking Claude's full analytical potential.

---

## 7. Framework 5 — Outline-First Content Pattern

> **Plan structure before writing.** Leverages Claude's extended thinking to plan in the reasoning phase, then generate coherent long-form content.

### How It Works

```mermaid
flowchart TD
    A[Content Request] --> B["Planning Suggestion<br/>Take time to plan..."]
    B --> C[Content Requirements<br/>Topics to cover]
    C --> D[Structural Guidance<br/>How to organize]
    D --> E[Quality Criteria]

    subgraph "Claude's Process"
        F[Extended Thinking:<br/>Plans outline] --> G[Output:<br/>Structured content]
    end

    E --> F

    style A fill:#264653,color:#fff
    style B fill:#2a9d8f,color:#fff
    style F fill:#e9c46a,color:#000
    style G fill:#2d6a4f,color:#fff
```

### Template

```
I need [content type] for [audience/purpose].

Please take time to consider the most logical structure for this [content type]
that will help [audience] understand [what they need to understand].

The [content type] needs to cover: [topic 1], [topic 2], [topic 3],
[topic 4], and [topic 5].

Think about how to organize this information to [achieve structural goal],
making it easy for [audience] to both [goal A] and [goal B].

The final [content type] should [quality criterion 1], [quality criterion 2],
and [quality criterion 3].
```

### Example — AWS Control Tower Deployment Guide

```
I need a deployment guide for our multi-account AWS Control Tower setup
that will be used by our enterprise IT team.

Please take time to consider the most logical structure for this guide
that will help our team understand both the concepts and practical steps.

The guide needs to cover: Control Tower account structure, guardrail
implementation, account provisioning workflows, federation with our
corporate Active Directory, and ongoing governance processes.

Think about how to organize this information to separate conceptual
understanding from step-by-step procedures, making it easy for team
members to both understand the "why" and execute the "how."

The final guide should be technically precise with accurate AWS service
references, include actual CLI commands or CloudFormation snippets where
appropriate, and be accessible to IT staff who understand enterprise
systems but may be new to AWS.
```

**Design insight:** You do NOT need to split into separate "outline" and "writing" prompts. With extended thinking enabled, the planning happens naturally in the reasoning phase.

---

## 8. Framework 6 — Hybrid Prompt Pattern

> **The "Goldilocks zone."** Balances structure and creative freedom. Best for complex design and decision-making with multiple requirements and creative potential.

### How It Works

```mermaid
flowchart TD
    A["Context Setting<br/>Role + scenario"] --> B["General Thinking Guidance<br/>'Think deeply about...'"]
    B --> C["Problem Statement<br/>Requirements + constraints"]
    C --> D["Key Considerations List<br/>Important factors (not prescriptive)"]
    D --> E["Open-Ended Exploration<br/>'Don't feel limited to conventional patterns...'"]
    E --> F["Flexible Output Request<br/>'Provide recommendation with justification'"]

    style A fill:#264653,color:#fff
    style B fill:#2a9d8f,color:#fff
    style C fill:#e9c46a,color:#000
    style D fill:#f4a261,color:#000
    style E fill:#e76f51,color:#fff
    style F fill:#2d6a4f,color:#fff
```

### Template

```
You're [role/scenario description] that requires [key constraints/qualities].

Think deeply about [designing/creating/developing] an optimal [solution type]
that balances [dimension 1], [dimension 2], [dimension 3], and [dimension 4].

The [solution/platform/application] needs to: [requirement 1], [requirement 2],
[requirement 3], and [requirement 4].

Consider these key aspects in your design:
- [Consideration 1]
- [Consideration 2]
- [Consideration 3]
- [Consideration 4]
- [Consideration 5]
- [Consideration 6]

Explore different [architectural/strategic] approaches that might address
these requirements. Don't feel limited to conventional [domain] patterns
if you see opportunities for innovative approaches that could better
serve this use case.

Provide a recommended [architecture/solution/strategy] with justification
for your key [design/strategic] decisions.
```

### Example — Healthcare Data Platform

```
You're architecting a cloud-based health data platform on AWS for a hospital
network that handles sensitive patient information.

Think deeply about designing a HIPAA-compliant solution that effectively
balances security, performance, scalability, and cost considerations.

The platform needs to: ingest data from various hospital systems
(EHR, imaging, lab), store approximately 5PB of data with 30% annual growth,
support real-time analytics for clinical decision support, and maintain
audit trails for all access to PHI.

Consider these key aspects in your design:
- Data encryption approaches (at-rest and in-transit)
- Authentication and authorization mechanisms
- Network security architecture
- Storage tiers for different data types and access patterns
- Scalable analytics capabilities
- Disaster recovery and business continuity

Explore different architectural approaches that might address these
requirements. Don't feel limited to conventional healthcare IT patterns
if you see opportunities for innovative approaches that could better
serve this use case.

Provide a recommended architecture with justification for your key design
decisions, highlighting the AWS services you would use and how they
would work together.
```

---

## 9. Technical Problem-Solving Prompts

### 9.1 Four Foundational Techniques

| Technique | Purpose | Example Prompt |
|-----------|---------|----------------|
| **Step-by-Step Instructions** | Systematic problem-solving | `"First identify the bottleneck, then evaluate potential solutions, finally recommend the optimal approach"` |
| **Persona Setting** | Focus domain knowledge | `"You're an AWS Database Specialist helping troubleshoot an RDS performance issue"` |
| **Edge Case Exploration** | Ensure comprehensive analysis | `"Before providing your solution, consider edge cases like empty inputs, boundary conditions, and resource constraints"` |
| **Solution Criteria** | Define what "good" means | `"Your architecture recommendation should prioritize: (1) fault tolerance, (2) cost efficiency, (3) operational simplicity"` |

### 9.2 Debugging Prompt — EC2/RDS Troubleshooting

```
You're an AWS Cloud Support Engineer. I have an EC2 instance that keeps
timing out when connecting to an RDS database.

Walk through the troubleshooting steps one by one.
Consider network configuration, security groups, and any other potential issues.

After analyzing, give me the most likely cause and a recommended fix.
```

**Structure breakdown:**
1. **Persona** — "AWS Cloud Support Engineer" focuses domain knowledge
2. **Step directive** — "one by one" enforces systematic analysis
3. **Scope** — network, security groups, other issues
4. **Synthesis** — "most likely cause and recommended fix"

### 9.3 Code Generation Template

```
Write {language} code for: {requirement}

Before writing any code:
1. Identify potential edge cases and error conditions
2. Consider performance implications for large inputs
3. Think about how to make the code maintainable

Then provide a complete solution with:
- Comprehensive error handling
- Input validation
- Clear comments explaining your approach
- Examples showing how to use the code
```

**Why it works:** The "Before writing any code" section forces Claude's extended thinking budget to be spent on *anticipatory reasoning* before any code output begins. This mirrors how experienced developers design before implementing.

### 9.4 Prescriptive Instruction Style

```
Analyze this urban planning problem using the following steps:
1. Identify at least 3 main causes of congestion
2. List exactly 5 potential solutions that fit the budget
3. Calculate the estimated traffic reduction for each solution
4. Create a table comparing all solutions by cost, timeline, and impact
5. Select the top solution and justify it
6. Outline an implementation plan with specific milestones
```

**When to use:** Only when precise numeric outputs and specific formats are mandatory.

---

## 10. Business Analysis Prompts

### 10.1 Four Structured Analysis Frameworks

| Framework | Prompt Structure |
|-----------|-----------------|
| **SWOT** | `"Perform a SWOT analysis identifying: Strengths, Weaknesses, Opportunities, Threats"` |
| **Cost-Benefit** | `"For each option, analyze: (1) Implementation costs, (2) Operational costs, (3) Projected benefits, (4) ROI timeline"` |
| **Market Entry** | `"Evaluate market entry options considering: target audience, competitive landscape, pricing strategy, distribution channels"` |
| **AWS 6 R's Migration** | `"Analyze cloud migration using the 6 R's: Rehost, Replatform, Repurchase, Refactor, Retire, Retain"` |

### 10.2 Parameterized Business Analysis Template

```
Act as a senior AWS Solutions Architect advising a client
{industry_context} on the following scenario:

{scenario}

{framework_instruction}

After your analysis, provide clear recommendations with rationale.
Feel free to brainstorm multiple factors in each category
before finalizing your response.
```

**Key phrase:** `"Feel free to brainstorm multiple factors...before finalizing"` — explicitly invites exploratory thinking in Claude's scratchpad.

### 10.3 Data-Driven Decision Making

```
We have quarterly sales data for four AWS services (EC2, S3, RDS, Lambda).
EC2 and S3 sales have been flat, RDS has grown 20%, Lambda has declined 10%.
Market growth this quarter was 5% overall.

Analyze this data and provide insights:
- How is each service performing relative to the market?
- What might explain RDS's strong growth and Lambda's decline?
- Suggest one strategic recommendation for each service.

Make sure to explain your reasoning for each insight.
```

### 10.4 N-Shot Business Example — SaaS Churn

**Example reasoning pattern to teach Claude:**
```
Problem: A SaaS company is experiencing a 5% monthly churn rate.
What strategies could help reduce this churn?

Reasoning:
To address the churn problem, I'll analyze through multiple lenses:

1) Customer Perspective Analysis:
   - Customers may be churning due to: poor onboarding, missing features,
     bad support, or finding better alternatives
   - Need to consider both new and longstanding customers

2) Product-Market Fit Analysis:
   - 5% monthly churn (60% annual) suggests potential product-market fit issues
   - Need to identify if this affects all customer segments or just specific ones

Answer:
To reduce the 5% monthly churn rate, I recommend a three-pronged approach:
1. Immediate tactical improvements:
   - Implement exit surveys to identify specific pain points
   - Create a "save team" focused on retention for at-risk customers
   - Enhance onboarding and customer success touchpoints
...
```

---

## 11. Content Generation Prompts

### 11.1 Outline-First Generation

```
Create a comprehensive {content_type} about {topic} for a {audience} audience.

First, create a detailed outline with main sections and key points for each section.
Then, write the complete {content_type} following that outline. Each section should have:
- Clear headings
- Engaging introductory sentences
- Concrete examples or data points
- Actionable takeaways

Ensure the content is well-organized, engaging, and provides practical value.
```

**Why it works:** The word "First" followed by "Then" creates a mandatory two-phase sequence: *outline generation* (planning) before *prose writing*.

### 11.2 Creative Brainstorming Template

```
I need creative ideas for the following scenario:

{scenario}

Please think expansively and consider unconventional approaches. In your thinking:
- Generate a wide range of possibilities
- Consider cross-domain inspiration
- Think about how to combine different elements in novel ways
- Evaluate the most promising ideas in more depth

{constraints}

Develop 3-5 of your best ideas into more detailed concepts.
```

**Example instantiation:**
- **Scenario:** "A mid-sized city wants to increase community engagement with its public parks while addressing sustainability and technological integration."
- **Constraints:** "Proposals should be implementable within $500,000. Solutions should appeal to diverse age groups. Priority to ideas implementable within 12 months."

### 11.3 Extended Thinking Invitation for Creative Work

```
We need a catchy theme for our upcoming AWS re:Invent workshop on serverless
architecture. Brainstorm 5 creative theme ideas, each with a brief description.
Use extended thinking to consider different angles – for example, playful tech
puns, futuristic concepts, or analogies to real-world systems – before
finalizing the list.
```

**Why it works:** "Use extended thinking to consider different angles" is a direct meta-instruction that diversifies exploration before commitment.

---

## 12. Content Refinement Prompts

### Targeted Feedback Patterns

| Type | Prompt | Purpose |
|------|--------|---------|
| **Clarity Check** | `"Review the above content and identify any sections that could be clearer. Then provide revised versions of those sections."` | Find and fix confusing explanations |
| **Technical Accuracy** | `"Verify all technical claims in this document and flag any statements that need correction or qualification."` | Ensure factual correctness |
| **Tone Adjustment** | `"Revise this email to sound more conversational while maintaining professionalism."` | Adjust writing style |
| **Conciseness** | `"Condense this 3-paragraph explanation into a single, impactful paragraph without losing key information."` | Tighten wordy sections |

### Iterative Refinement Template

```
Review this content:

{content}

Based on this feedback:

{feedback}

Improve these specific areas:

{improvement_areas}

Return the complete refined content with improvements incorporated seamlessly.
```

### Formatting Consistency Enforcer

```
Review this document for formatting consistency:

{document}

Apply these formatting guidelines consistently throughout:

{format_guidelines}

Return the document with consistent formatting applied to all sections.
```

### Self-Review / Quality Control (Meta-Prompt)

```
Review this content:

{content}

Evaluate it against these criteria:

{review_criteria}

Identify:
1. Specific strengths of the content
2. Areas that need improvement
3. Any inconsistencies, gaps, or errors
4. Suggestions for enhancement

Provide a detailed analysis with specific examples.
```

**Why it works:** This is a "meta-prompt" — Claude audits its own output. The four-category structure ensures the review is actionable, not generic.

---

## 13. Technical Documentation Prompts

### 13.1 Two-Step Content Generation Pipeline

```mermaid
flowchart LR
    A["Step 1: Generate Outline<br/>budget_tokens: 4,000"] --> B["Step 2: Generate Full Content<br/>budget_tokens: 16,000"]
    B --> C["Optional: Enhance<br/>budget_tokens: 8,000"]
    C --> D["Optional: Refine Section<br/>budget_tokens: 4,000"]

    style A fill:#264653,color:#fff
    style B fill:#2a9d8f,color:#fff
    style C fill:#e9c46a,color:#000
    style D fill:#f4a261,color:#000
```

**Step 1 — Outline Generation:**
```
Create a detailed outline for {content_type} about {topic}.
Include main sections and subsections in a structured format.
```

**Step 2 — Full Content Generation (anchored to outline):**
```
Using this outline:

{outline}

Generate comprehensive content about {topic}. Follow the outline structure
exactly, with appropriate headings, subheadings, and well-developed sections.
```

### 13.2 AWS Architecture Documentation Generator

```
You are an AWS Solutions Architect creating documentation for {solution_name}.

Generate comprehensive technical documentation following this exact structure:

# {solution_name}: Architecture Documentation

## 1. Introduction
- Purpose and scope
- Intended audience ({audience})
- Key terminology

## 2. Solution Overview
- Business context and requirements
- High-level architecture
- Key design decisions

## 3. Architecture Diagram & Components
{component_list}

## 4. Deployment Steps
- Prerequisites
- Step-by-step implementation
- Validation and testing

## 5. Security Considerations
- IAM roles and permissions
- Data protection
- Network security

## 6. Cost Considerations
- Resource pricing
- Optimization opportunities

## 7. Conclusion & Next Steps

Use markdown formatting with proper headings, code blocks for configuration
examples, and bullet points for lists. Write in a clear, professional tone
suitable for {audience}. Include practical examples and best practices.
```

### 13.3 Documentation Enhancement (Injection Pattern)

```
I have this base documentation:

{base_doc}

Please enhance it with these specific details:

{specific_requirements}

Also, add these code examples at appropriate places:

{code_examples}

Make sure the final documentation remains coherent and flows naturally.
```

### 13.4 Section Refinement (Surgical Edit)

```
In this documentation:

{document}

Please refine the section "{section_heading}" according to these instructions:

{refinement_instructions}

Return the complete updated documentation with the refined section.
```

---

## 14. Business Report Prompts

### 14.1 Report Generation Pipeline

```mermaid
flowchart TD
    A["1. Report Framework<br/>(structure by type)"] --> B["2. Detailed Analysis<br/>(data-driven insights)"]
    B --> C["3. Recommendations<br/>(3-5 prioritized actions)"]
    C --> D["4. Executive Summary<br/>(generated LAST)"]

    style A fill:#264653,color:#fff
    style B fill:#2a9d8f,color:#fff
    style C fill:#e9c46a,color:#000
    style D fill:#e76f51,color:#fff
```

### 14.2 Financial Report Framework

```
You're creating a financial report for {audience}.

The report should focus on these key metrics:
{key_metrics}

Generate a complete report framework following this structure:

# {Report Title}: Financial Analysis

## Executive Summary
*2-3 paragraphs highlighting key financial metrics and recommendations*

## Overview of Financial Performance
*Brief context and period covered*

## Key Findings
*Major insights from the analysis*

## Detailed Analysis
*In-depth examination of financial data*

## Recommendations
*Actionable next steps with expected outcomes*

## Appendix: Data Tables
*Supporting data in tabular format*

For executive audiences, ensure the Executive Summary is concise and
highlights only the most critical findings and recommendations.
Format using markdown with proper headings and sections.
```

### 14.3 Data-Driven Analysis Section Generator

```
Based on this report framework:

{report_framework}

And using this data:

{data_summary}

Generate the "Detailed Analysis" section of the report,
considering this business context:

{business_context}

Focus on extracting meaningful insights from the data, including:
1. Identifying key trends and patterns
2. Highlighting anomalies or areas of concern
3. Making connections between different metrics
4. Contextualizing the data within the broader business environment

Use appropriate data visualizations (described in text) where they
would enhance understanding. Maintain a professional, objective tone.
```

### 14.4 Recommendations Generator

```
Based on this analysis:

{analysis_section}

Generate 3-5 prioritized, actionable recommendations that:

1. Directly address the key issues identified in the analysis
2. Consider these business constraints: {constraints}
3. Support these objectives: {objectives}
4. Include expected outcomes and implementation considerations

Format recommendations as clear, concise bullet points with brief explanations.
Prioritize by potential impact and implementation feasibility.
```

### 14.5 Executive Summary Generator

```
Based on these key findings:

{key_findings}

And these recommendations:

{recommendations}

Create an executive summary for a report with this purpose:

{report_purpose}

The summary must:
1. Be no more than {max_paragraphs} paragraphs
2. Highlight only the most critical 2-3 findings
3. Mention the top 1-2 recommendations
4. Use clear, direct language appropriate for executives
5. Avoid technical jargon and excessive detail

The executive should understand the main message in 30 seconds of reading.
```

**Key design:** Generated *last* (after findings and recommendations exist). The "30 seconds" constraint overrides Claude's tendency toward completeness.

---

## 15. Narrative & Case Study Prompts

### 15.1 Narrative Generation Pipeline

```mermaid
flowchart TD
    A["1. Case Study Outline<br/>Challenge → Solution → Results arc"] --> B["2. Section-by-Section Development<br/>Consistent tone & terminology"]
    B --> C["3. Technical Depth Enhancement<br/>Weave in technical details"]
    C --> D["4. Bookends: Intro + Conclusion<br/>Generated together for resonance"]

    style A fill:#264653,color:#fff
    style B fill:#2a9d8f,color:#fff
    style C fill:#e9c46a,color:#000
    style D fill:#e76f51,color:#fff
```

### 15.2 Case Study Outline Generator

```
Create a detailed outline for a case study about {company_name}'s journey
in {solution_area}.

Their key challenge was: {challenge_summary}

Use this narrative structure:

# How {company_name} Transformed Their {solution_area} with AWS

## Background
*Company introduction and context*

## Challenges
*Specific problems they faced*

## Solution
*How AWS services addressed the challenges*

## Implementation Journey
*Key milestones and approach*

## Results and Benefits
*Quantifiable outcomes and qualitative improvements*

## Lessons Learned
*Key takeaways and best practices*

## Looking Ahead
*Future plans and next steps*

For each section, provide 3-5 bullet points of specific items to include,
focusing on creating a coherent narrative that flows logically
from challenge to solution to results.
```

### 15.3 Narrative Section Developer

```
Based on this outline:

{outline}

Write the "{section_name}" section of the narrative,
incorporating these key points:

{key_points}

Use a {target_tone} tone that engages the reader while delivering
valuable information.

The narrative should flow logically from previous sections and maintain
consistent terminology, names, and references throughout.
```

### 15.4 Technical Depth Enhancement

```
Enhance this narrative section with technical details:

{narrative_section}

Incorporate these technical specifics:

{technical_details}

Ensure the section remains highly readable and engaging
for non-technical audiences.

Balance storytelling with technical accuracy by:
1. Introducing technical concepts through the lens of problems they solved
2. Using brief explanations for technical terms where needed
3. Connecting technical details to business outcomes
4. Maintaining the narrative flow throughout
```

### 15.5 Narrative Bookends Generator (Intro + Conclusion)

```
For this narrative:

{narrative_outline}

Create:

1. An engaging introduction that:
   - Hooks the reader with a compelling situation or statistic
   - Introduces the main entity/organization
   - Hints at the transformation to come
   - Is no more than 2-3 paragraphs

2. A powerful conclusion that:
   - Reinforces these key results: {key_results}
   - Provides a broader perspective on the impact
   - Leaves the reader with a clear takeaway
   - Optionally includes a forward-looking statement

Target these for audience: {target_audience}
```

**Why both together:** Generating bookends in a single call allows thematic resonance — the conclusion can mirror language or metaphors established in the introduction.

---

## 16. Complexity Navigation Frameworks

### 16.1 Decomposition Framework

```mermaid
flowchart TD
    A["Step 1: Identify Major Parts<br/>'Break down the key components of...'"] --> B["Step 2: Drill Into Sub-Tasks<br/>'Focus on [component]. What are the specific considerations?'"]
    B --> C["Step 3: Solve Each Subproblem<br/>'What are our options for [X] and the tradeoffs?'"]
    C --> D["Step 4: Integrate Solutions<br/>'How do these pieces fit together?'"]

    style A fill:#264653,color:#fff
    style B fill:#2a9d8f,color:#fff
    style C fill:#e9c46a,color:#000
    style D fill:#2d6a4f,color:#fff
```

| Step | Prompt | Purpose |
|------|--------|---------|
| **Identify** | `"Claude, help me break down the key components involved in designing a multi-region disaster recovery solution for our e-commerce platform."` | Top-level decomposition |
| **Drill Down** | `"Now, let's focus on the database replication aspect. What are the specific considerations and tasks we need to address here?"` | Sub-task enumeration |
| **Solve** | `"Let's tackle the database replication first. What are our options in AWS and what are the tradeoffs?"` | Comparative analysis |
| **Integrate** | `"Now that we've addressed each component, how do these pieces fit together in our overall architecture?"` | Synthesis |

**Additional decomposition prompts:**
- `"Break down our microservices migration into major components and dependencies."`
- `"Identify the key aspects we need to consider for this compliance-heavy architecture."`
- `"What are the separate workstreams we should establish for this cloud transformation?"`

### 16.2 Constraint-Based Reasoning Framework

```mermaid
flowchart TD
    A["Step 1: List All Constraints<br/>'Our solution must: stay under $15k/mo,<br/>sub-200ms latency, comply with HIPAA...'"] --> B["Step 2: Understand Impacts<br/>'How does HIPAA restrict our<br/>database and storage options?'"]
    B --> C["Step 3: Brainstorm Within Boundaries<br/>'Given these constraints,<br/>what are viable approaches?'"]
    C --> D["Step 4: Validate<br/>'Does this stay within budget<br/>while meeting performance requirements?'"]

    style A fill:#e76f51,color:#fff
    style B fill:#f4a261,color:#000
    style C fill:#2a9d8f,color:#fff
    style D fill:#264653,color:#fff
```

**Parameterized Constraint-Based Template:**

```
I need to design a solution with the following requirements:
- {requirement_1}
- {requirement_2}
- {requirement_3}

The solution MUST adhere to these constraints:
- {constraint_1}
- {constraint_2}
- {constraint_3}

Please use constraint-based reasoning to:
1. Analyze how each constraint affects our possible solutions
2. Identify viable approaches that satisfy ALL constraints
3. Recommend the best option with justification
```

**Key design:** The word "MUST" is capitalised to reinforce absolute adherence. Requirements and constraints are clearly separated — constraints carry higher logical priority.

### 16.3 Iterative Refinement Framework

```mermaid
flowchart TD
    A["Step 1: Draft Initial Solution<br/>'Give me a basic architecture for...'"] --> B["Step 2: Evaluate<br/>'What are the potential bottlenecks<br/>or limitations?'"]
    B --> C["Step 3: Refine<br/>'How can we improve [component]<br/>to handle [specific weakness]?'"]
    C --> D{Satisfied?}
    D -->|No| B
    D -->|Yes| E([Final Solution])

    style A fill:#264653,color:#fff
    style B fill:#e76f51,color:#fff
    style C fill:#2a9d8f,color:#fff
    style E fill:#2d6a4f,color:#fff
```

**Staged iteration example — Database Migration:**

| Stage | Prompt | Focus |
|-------|--------|-------|
| **Initial Draft** | `"Outline a basic approach for a zero-downtime database migration."` | Core functionality |
| **First Refinement** | `"What failure points exist in this migration plan?"` | Reliability |
| **Second Refinement** | `"How can we modify the plan to reduce the maintenance window?"` | Performance |
| **Final Polish** | `"What monitoring and verification steps should we add to ensure success?"` | Operational excellence |

**Why this order works:** Functionality first, reliability second, performance third, observability last — mirrors the AWS Well-Architected Framework priority ordering.

---

## 17. Token Optimization Patterns

### 17.1 Conciseness Optimization (67% Savings)

| | Prompt | Tokens |
|---|--------|--------|
| **Before** | `"I would like you to please, if possible, provide a detailed explanation that is thorough and comprehensive regarding the advantages of using Amazon S3 for data storage."` | 42 |
| **After** | `"Explain the key advantages of Amazon S3 for data storage."` | 14 |
| | **Savings** | **67%** |

**Rule:** Strip polite filler, redundant qualifiers, and verbose phrasing. Use direct imperative form.

### 17.2 Structured Bullet-Point Format (22% Savings)

**Before (90 tokens, narrative):**
```
I need to understand the differences between Amazon RDS and DynamoDB
for my application. My application needs to handle user profiles,
product data, and transaction history. We expect high read volumes
but moderate writes. Cost efficiency is important, and we need
reliable backups. Which database should I choose?
```

**After (70 tokens, structured):**
```
Compare RDS vs DynamoDB for:
• Application needs: user profiles, product catalog, transaction history
• Traffic pattern: high reads, moderate writes
• Requirements: cost efficiency, reliable backups
• Recommendation: which should I choose?
```

**Rule:** Replace narrative paragraphs with labeled categorical bullet points.

### 17.3 Complexity Self-Assessment Meta-Prompt

```
Would you consider this request Simple, Medium, Complex, or Very Complex? Why?
```

**Purpose:** Ask Claude to classify task complexity *before* deciding whether to enable extended thinking and how much budget to allocate.

---

## 18. Migration Patterns (3.5 → 3.7)

### The Core Shift: Remove Explicit Chain-of-Thought

```mermaid
flowchart LR
    subgraph "Claude 3.5 (Old)"
        A["Let's solve this step by step:<br/>1. Analyze what's being asked<br/>2. Break down the problem<br/>3. Solve each part<br/>4. Combine results<br/><br/>{actual_prompt}"]
    end

    subgraph "Claude 3.7 (New)"
        B["{actual_prompt}<br/><br/>+ Extended thinking handles<br/>reasoning internally"]
    end

    A -->|"Remove CoT wrapper"| B

    style A fill:#e76f51,color:#fff
    style B fill:#2d6a4f,color:#fff
```

**Before (Claude 3.5):**
```
Let's solve this step by step:
1. First, carefully analyze what's being asked
2. Break down the problem into parts
3. Solve each part methodically
4. Combine the results for a final answer

{actual_prompt}
```

**After (Claude 3.7):**
```
{actual_prompt}
```

With `"thinking": {"type": "enabled", "budget_tokens": N}` in the API call.

### Migration Checklist
- Remove explicit reasoning instructions
- Preserve essential context
- Maintain professional terminology
- Keep critical structure where needed
- Set appropriate reasoning budgets

### Simplified Prompts Produce Better Results

**Claude 3.5 (verbose, prescriptive):**
> Multi-step instructions for customer feedback analysis with explicit reasoning directives

**Claude 3.7 (simplified):**
```
Analyze this customer feedback and suggest product improvements
```

> "We simplified it to 'Analyze this customer feedback and suggest product improvements,' and the results were actually better! The model naturally structured its response with assumptions, analysis, and recommendations without explicit prompting."

---

## 19. Tool Use & AWS Integration Prompts

### 19.1 Security Review Template

```
Review the following architecture for security vulnerabilities:

{architecture_description}

Please provide a comprehensive security analysis with these sections:
1. Overview of potential threat vectors
2. Critical vulnerabilities that need immediate attention
3. Medium-priority security concerns
4. Recommended mitigations for each issue identified
5. AWS security services that could improve the architecture

Think deeply about both obvious and non-obvious security implications.
```

### 19.2 Customer Feedback Analysis (with Extended Thinking)

```
Below is a collection of customer feedback about our product.
Please analyze this feedback and provide:
1. Common themes or patterns
2. Specific pain points customers are experiencing
3. Prioritized recommendations for product improvements

Customer Feedback:
{feedback_text}
```

### 19.3 Natural Language → Tool Call Examples

| User Query | Claude Maps To | Tool Called |
|------------|---------------|------------|
| `"How many units of product ABC123 do we have in stock?"` | Product inventory lookup | `query_product(product_id="ABC123")` |
| `"What error patterns appeared in yesterday's logs?"` | Log analysis workflow | `analyze_logs(date, service)` → Step Functions |
| `"Calculate 1234 * 5678"` | Mathematical computation | `calculator(expression="1234*5678")` |

### 19.4 Reasoning Budget by Task Complexity

| Task Type | Example | Budget |
|-----------|---------|--------|
| Quick Facts | `"What are the default CORS settings for S3?"` | Standard (no thinking) |
| Simple Explanations | `"Explain the difference between SQS and SNS"` | Standard (no thinking) |
| Moderate Analysis | `"Compare EC2 Auto Scaling vs. Fargate for my web app"` | 2,000–4,000 tokens |
| Complex Reasoning | `"Design a multi-region disaster recovery architecture"` | 8,000+ tokens |
| Creative/Comprehensive | `"Create a detailed migration plan from on-prem to cloud"` | 8,000–16,000 tokens |

---

## 20. Anti-Patterns to Avoid

```mermaid
flowchart TD
    A[Prompt Overloading<br/>Too much info + too many instructions] -->|Fix| A2[Break into smaller focused prompts<br/>Use bullets/numbers for multi-part requests]
    B[Ambiguous Instructions<br/>Unclear or conflicting guidance] -->|Fix| B2[Review for clarity before submitting<br/>Specify exactly what response you need]
    C[Over-Constraining<br/>Micromanaging every aspect] -->|Fix| C2[Provide structure but avoid<br/>excessive constraints. Trust Claude.]
    D[Ignoring the Reasoning<br/>Not reviewing thinking block] -->|Fix| D2[Regularly examine thinking output<br/>to understand Claude's interpretation]

    style A fill:#e76f51,color:#fff
    style B fill:#e76f51,color:#fff
    style C fill:#e76f51,color:#fff
    style D fill:#e76f51,color:#fff
    style A2 fill:#2d6a4f,color:#fff
    style B2 fill:#2d6a4f,color:#fff
    style C2 fill:#2d6a4f,color:#fff
    style D2 fill:#2d6a4f,color:#fff
```

### Debugging Prompt Issues via Reasoning Block

Monitor Claude's thinking block for these signal phrases:

| Signal Phrase | Diagnosis |
|---------------|-----------|
| `"I'm not sure what"` or `"unclear"` | **AMBIGUITY** — Claude is confused about what you're asking |
| `"There are multiple ways to interpret"` | **MULTIPLE INTERPRETATIONS** — Your prompt has several possible meanings |
| `"I'll try to address all"` + multiple `"First"` | **OVERLOADED PROMPT** — You're asking too many things at once |

---

## 21. Quick Reference Decision Table

```mermaid
flowchart TD
    Start([Your Task]) --> Q1{Simple factual<br/>question?}
    Q1 -->|Yes| R1[Standard Mode<br/>No extended thinking]
    Q1 -->|No| Q2{Tried General<br/>Instruction?}
    Q2 -->|No| R2[Use General Instruction Pattern<br/>~80% of tasks]
    Q2 -->|Yes, need more structure| Q3{What type?}
    Q3 -->|Sequential troubleshooting| R3[Step-by-Step Pattern]
    Q3 -->|Need consistent methodology| R4[N-Shot Pattern]
    Q3 -->|Known framework exists| R5[Framework-Based Analysis]
    Q3 -->|Long-form content| R6[Outline-First Pattern]
    Q3 -->|Complex design + creativity| R7[Hybrid Pattern]

    style R1 fill:#6c757d,color:#fff
    style R2 fill:#2d6a4f,color:#fff
    style R3 fill:#e76f51,color:#fff
    style R4 fill:#264653,color:#fff
    style R5 fill:#e9c46a,color:#000
    style R6 fill:#2a9d8f,color:#fff
    style R7 fill:#f4a261,color:#000
```

### Cross-Cutting Principles (Apply to ALL Patterns)

| Principle | Technique | Example Phrase |
|-----------|-----------|----------------|
| **Pre-reasoning directive** | Force thinking before output | `"Before writing any code..."`, `"Before providing your solution..."` |
| **Brainstorm permission** | Invite exploratory thinking | `"Feel free to brainstorm multiple factors before finalizing..."` |
| **Persona + domain + task** | Focus domain expertise | `"You're an AWS Cloud Support Engineer..."` |
| **Two-phase sequencing** | Plan before produce | `"First X, then Y"` |
| **Named framework invocation** | Activate trained knowledge | `"Using the 6 R's framework..."` |
| **Criteria-first prompting** | Anchor analysis | `"Prioritize: (1) fault tolerance, (2) cost efficiency..."` |
| **Depth activation** | Signal thorough analysis | `"Think deeply about both obvious and non-obvious implications"` |
| **Open exploration** | Allow creative latitude | `"Don't feel limited to conventional patterns..."` |

---

*Generated from the "Mastering Claude 3.7's Cognitive Potential" workshop repository.*
