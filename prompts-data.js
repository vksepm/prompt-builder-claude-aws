// prompts-data.js — Data layer for Prompt Builder
// Global TECHNIQUES array consumed by app.js

const TECHNIQUES = [

  // ── CORE FRAMEWORKS ────────────────────────────────────────────────

  {
    id: 'general-instruction',

    name: 'General Instruction Pattern',
    category: 'Core Frameworks',
    icon: 'psychology',
    tagline: 'The default starting point for ~80% of all tasks',
    description: 'The General Instruction Pattern is the recommended starting point for nearly all Claude interactions. It provides context, open-ended guidance, a clear problem statement, depth indicators, and an expected output format — allowing Claude to structure its own reasoning process rather than being micromanaged.',
    howItHelps: 'By giving Claude the role/domain context and asking it to "think deeply," you activate extended reasoning without prescribing the steps. The depth indicator signals the dimensions to consider without dictating the order. This consistently outperforms overly prescriptive prompts because Claude can allocate its reasoning budget to the most relevant sub-problems.',
    scenarios: [
      'Architecture decisions requiring trade-off analysis across multiple dimensions',
      'Strategic recommendations where multiple viable approaches exist',
      'Technical investigations where the root cause is not yet known',
      'Any new task you are attempting to prompt for the first time',
      'Complex analyses requiring synthesised domain expertise',
      'Policy or design decisions with competing constraints and priorities',
    ],
    tips: [
      'Start here for every new task — escalate to more complex patterns only if results are insufficient',
      'The phrase "think deeply about" signals Claude to use its full reasoning capacity',
      'List 3–5 dimensions in the depth indicator; listing 10+ becomes over-constraining',
      'The output format section guides structure without mandating it — Claude will adapt naturally',
    ],
    fields: [
      {
        id: 'context',
        label: 'Context Setting',
        type: 'textarea',
        placeholder: 'As an AWS Solutions Architect, I need you to think deeply about an optimal disaster recovery strategy for a financial services application.',
        required: true,
        hint: 'Role, domain, and scenario that frames the problem',
      },
      {
        id: 'problem',
        label: 'Problem Statement',
        type: 'textarea',
        placeholder: 'The application processes payment transactions with a required SLA of 99.99% availability, must comply with financial regulations in multiple regions, and has an RTO of 15 minutes and RPO of 5 minutes.',
        required: true,
        hint: 'The specific question or challenge with all relevant details and constraints',
      },
      {
        id: 'dimensions',
        label: 'Depth Indicator',
        type: 'textarea',
        placeholder: 'In your analysis, consider regulatory compliance requirements, data replication approaches, failover mechanisms, and cost implications of different architectural options.',
        required: false,
        hint: 'List of dimensions to consider (security, scalability, cost, etc.)',
      },
      {
        id: 'output_format',
        label: 'Expected Output Format',
        type: 'text',
        placeholder: 'Provide a recommended architecture with justification for your choices, including which AWS services you would use and how they work together.',
        required: false,
        hint: 'What form should the response take?',
      },
    ],
    template(v) {
      const parts = [v.context, '', v.problem];
      if (v.dimensions) parts.push('', v.dimensions);
      if (v.output_format) parts.push('', v.output_format);
      return parts.join('\n');
    },
    example: {
      label: 'Disaster Recovery Strategy',
      inputs: {
        context: 'As an AWS Solutions Architect, I need you to think deeply about an optimal disaster recovery strategy for a financial services application.',
        problem: 'The application processes payment transactions with a required SLA of 99.99% availability, must comply with financial regulations in multiple regions, and has an RTO of 15 minutes and RPO of 5 minutes.',
        dimensions: 'In your analysis, consider regulatory compliance requirements, data replication approaches, failover mechanisms, and cost implications of different architectural options.',
        output_format: 'Provide a recommended architecture with justification for your choices, including which AWS services you would use and how they would work together.',
      },
    },
  },

  {
    id: 'step-by-step',
    name: 'Step-by-Step Instruction Pattern',
    category: 'Core Frameworks',
    icon: 'low_priority',
    tagline: 'Two-phase systematic analysis — try General Instruction first',
    description: 'The Step-by-Step pattern is a secondary fallback used after the General Instruction Pattern proves insufficient (~20% of tasks). It restates the problem with context, then adds explicit numbered steps and success criteria in a follow-up prompt that uses the first response as context.',
    howItHelps: 'Phase 1 lets Claude structure its own reasoning. If that response is insufficient, Phase 2 injects explicit structure: numbered bottlenecks, likelihood estimation, metric identification, targeted solutions, and prioritisation. The two-phase approach avoids over-constraining Claude on tasks that don\'t need it.',
    scenarios: [
      'Lambda functions with unexplained timeouts or performance degradation',
      'Database connection issues where the cause spans multiple layers',
      'CI/CD pipeline failures that require systematic elimination of suspects',
      'API latency spikes that require bottleneck isolation across services',
      'Any technical issue where General Instruction gave a surface-level answer',
      'Situations where you need a prioritised action list rather than open analysis',
    ],
    tips: [
      'Always try the General Instruction Pattern first — most issues resolve at Phase 1',
      'Phase 2 is most effective when you paste Phase 1\'s response as context before sending',
      'The numbered steps in Phase 2 signal Claude to be exhaustive, not just exploratory',
      'Adjust the "factors" field to match your actual stack (Lambda, RDS, ECS, etc.)',
    ],
    fields: [
      {
        id: 'problem_description',
        label: 'Problem Description',
        type: 'textarea',
        placeholder: 'I have a Lambda function that keeps timing out during execution. It processes JSON files from S3, transforms the data, and writes results to DynamoDB.',
        required: true,
        hint: 'Describe the technical problem and its configuration context',
      },
      {
        id: 'problem_context',
        label: 'Additional Context',
        type: 'text',
        placeholder: 'e.g. Only occurs with files > 50 MB; started after last deployment',
        required: false,
        hint: 'Extra context that narrows the problem (optional)',
      },
      {
        id: 'issue_name',
        label: 'Issue Name',
        type: 'text',
        placeholder: 'Lambda timeout',
        required: false,
        hint: 'Short label for the issue used in Phase 2 prompt',
      },
      {
        id: 'factors',
        label: 'Factors to Investigate',
        type: 'textarea',
        placeholder: 'cold starts, memory allocation, S3 read performance, transformation complexity, and DynamoDB write capacity',
        required: false,
        hint: 'Comma-separated list of potential contributing factors',
      },
    ],
    steps: [
      {
        label: 'Phase 1 — General Analysis',
        instruction: 'Send this prompt to Claude to get an initial analysis. Copy the full response and paste it below before continuing.',
        template(v) {
          const ctx = v.problem_context ? '\n' + v.problem_context : '';
          const issue = v.issue_name || 'the issue';
          return `${v.problem_description}${ctx}\nPlease think thoroughly about what might be causing ${issue} and recommend potential solutions.`;
        },
        capture: {
          id: 'step1_response',
          label: 'AI Response from Phase 1',
          placeholder: "Paste Claude's full response here before advancing to the systematic follow-up…",
        },
      },
      {
        label: 'Phase 2 — Systematic Follow-up',
        instruction: 'Send this structured follow-up to Claude to get an exhaustive, prioritised analysis.',
        template(v) {
          const issue = v.issue_name || 'problem';
          const factors = v.factors || 'cold starts, memory allocation, service performance, transformation complexity, and capacity limits';
          return `Thanks for that initial analysis. Let's approach this ${issue} more systematically:

1. First, identify all potential bottlenecks in this execution path.
   Consider ${factors}.
2. For each bottleneck, estimate the likelihood it's causing our issue based on service limits and common patterns.
3. Suggest specific metrics or logs we should examine to confirm each potential cause.
4. Recommend targeted solutions for each likely bottleneck, with specific configuration changes.
5. Prioritize these recommendations based on implementation ease and potential impact.`;
        },
      },
    ],
    example: {
      label: 'Lambda Timeout Troubleshooting',
      inputs: {
        problem_description: 'I have a Lambda function that keeps timing out during execution. It processes JSON files from S3, transforms the data, and writes results to DynamoDB. The function currently has a 5-minute timeout configuration.',
        problem_context: '',
        issue_name: 'Lambda timeout',
        factors: 'cold starts, memory allocation, S3 read performance, transformation complexity, and DynamoDB write capacity',
      },
      stepOutputs: {
        step1_response: "Based on the description, the most likely causes of your Lambda timeout are:\n\n1. DynamoDB write throttling — if using provisioned capacity without sufficient WCUs, batch writes will be throttled and retried, consuming your timeout window.\n2. S3 read latency — reading large JSON files sequentially adds up; consider S3 streaming or S3 Select.\n3. Memory constraints — if transformation loads the entire file into memory, insufficient allocation causes slowdown.\n4. Cold starts — infrequent invocations add 1–2 seconds of initialisation overhead.\n\nRecommendations: (1) Switch DynamoDB to on-demand mode, (2) increase Lambda memory to 1024 MB, (3) add CloudWatch alarms for Duration P99 and ConsumedWriteCapacityUnits.",
      },
    },
  },

  {
    id: 'n-shot',
    name: 'N-Shot Prompting Pattern',
    category: 'Core Frameworks',
    icon: 'format_list_numbered',
    tagline: 'Teach by example — show reasoning, then apply it to a new problem',
    description: 'N-Shot Prompting teaches Claude how to solve a class of problems by providing one or more worked examples with explicit reasoning, then presenting the new problem to be solved. The <thinking> tags in the example make the reasoning pattern legible and transferable.',
    howItHelps: 'Claude internalises the underlying reasoning pattern (not just surface structure) from the examples. When the new problem is presented, it applies the same analytical lens — not by copying, but by adapting. This is especially effective for domain-specific analysis where the reasoning methodology matters as much as the answer.',
    scenarios: [
      'Cost optimisation analyses where you want consistent methodology across scenarios',
      'Security reviews that should always check the same risk categories',
      'Architecture assessments with a standard evaluation framework',
      'Code reviews where you want the same quality criteria applied every time',
      'Business case evaluations that need repeatable structure',
      'Teaching Claude a proprietary analytical framework used in your organisation',
    ],
    tips: [
      'Include <thinking> tags in your example to make the reasoning explicit and transferable',
      'One well-crafted example is usually enough; two examples help when edge cases differ',
      'The example doesn\'t need to be solved "perfectly" — it needs to show the right reasoning process',
      'Keep examples in the same domain as the new problem for best transfer',
    ],
    fields: [
      {
        id: 'analysis_type',
        label: 'Type of Analysis',
        type: 'text',
        placeholder: 'AWS cost optimisation',
        required: true,
        hint: 'The class of analysis you are teaching Claude to perform',
      },
      {
        id: 'example_problem',
        label: 'Example Problem',
        type: 'textarea',
        placeholder: 'A startup is running all workloads on EC2 On-Demand instances with high monthly bills.',
        required: true,
        hint: 'A concrete example problem Claude will learn from',
      },
      {
        id: 'example_reasoning',
        label: 'Example Reasoning (inside <thinking>)',
        type: 'textarea',
        placeholder: 'To analyze this cost optimization opportunity, I need to consider:\n1. Current state: All workloads on EC2 On-Demand (most expensive option).\n2. Workload characteristics: Are they consistent/predictable or variable/spiky?\n3. Commitment options: Reserved Instances vs Savings Plans.\n4. Alternative compute: Spot Instances, Graviton-based instances.\n5. Right-sizing: Are instances appropriately sized?\n6. Implementation complexity: Engineering effort, testing, migration risks.',
        required: false,
        hint: 'The reasoning steps that demonstrate the analytical methodology',
      },
      {
        id: 'example_solution',
        label: 'Example Solution / Recommendation',
        type: 'textarea',
        placeholder: 'Recommendation: Implement a three-tier approach:\n1. Purchase Compute Savings Plans for baseline capacity (up to 72% savings).\n2. Use Spot Instances for batch processing tasks (up to 90% savings).\n3. Right-size instances based on CloudWatch metrics.',
        required: false,
        hint: 'The conclusion reached after the example reasoning',
      },
      {
        id: 'new_problem',
        label: 'New Problem to Analyse',
        type: 'textarea',
        placeholder: 'A media company is running a data analytics platform on 20 large r5.4xlarge instances (24/7 operation) and experiencing high costs.',
        required: true,
        hint: 'The actual new problem you want Claude to solve using the learned approach',
      },
    ],
    template(v) {
      const reasoning = v.example_reasoning
        ? `\n<thinking>\n${v.example_reasoning}\n</thinking>`
        : '';
      const solution = v.example_solution
        ? `\n\n${v.example_solution}`
        : '';
      return `I'll show you how to ${v.analysis_type}, then I'd like you to analyze a new scenario using the same approach.

Example 1:
Problem: ${v.example_problem}
${reasoning}${solution}

Now, analyze this new scenario:
Problem: ${v.new_problem}`;
    },
    example: {
      label: 'AWS Cost Optimisation',
      inputs: {
        analysis_type: 'analyze AWS cost optimization opportunities',
        example_problem: 'A startup is running all workloads on EC2 On-Demand instances with high monthly bills.',
        example_reasoning: 'To analyze this cost optimization opportunity, I need to consider:\n1. Current state: All workloads on EC2 On-Demand (most expensive option).\n2. Workload characteristics: Are they consistent/predictable or variable/spiky?\n3. Commitment options: Reserved Instances vs Savings Plans.\n4. Alternative compute options: Spot Instances, Graviton-based instances.\n5. Right-sizing opportunities: Are instances appropriately sized for workloads?\n6. Implementation complexity: Engineering effort, testing needs, migration risks.',
        example_solution: 'Recommendation: Implement a three-tier approach:\n1. Purchase Compute Savings Plans for baseline capacity (up to 72% savings).\n2. Use Spot Instances for batch processing tasks (up to 90% savings).\n3. Right-size instances based on CloudWatch metrics to eliminate wasted capacity.\n\nThis approach should reduce monthly EC2 costs by approximately 60% with minimal application changes.',
        new_problem: 'A media company is running a data analytics platform on 20 large r5.4xlarge instances (24/7 operation) and experiencing high costs.',
      },
    },
  },

  {
    id: 'framework-based-analysis',
    name: 'Framework-Based Analysis Pattern',
    category: 'Core Frameworks',
    icon: 'account_tree',
    tagline: 'Suggest established frameworks without mandating rigid adherence',
    description: 'The Framework-Based Analysis Pattern presents well-known analytical frameworks (SWOT, AWS 6 R\'s, etc.) as helpful tools rather than mandatory structures. The key phrase "might be helpful...but feel free to use alternative approaches" unlocks Claude\'s full analytical potential while maintaining methodological rigour.',
    howItHelps: 'Presenting the framework as a suggestion rather than a mandate lets Claude choose the most appropriate analytical lens — or combine multiple frameworks — based on the actual problem. This produces richer analysis than forcing a rigid template, while still ensuring comprehensive coverage of the problem space.',
    scenarios: [
      'Cloud migration portfolio analysis using the AWS 6 R\'s framework',
      'Strategic business decisions that benefit from SWOT analysis',
      'Technology selection decisions with multiple competing options',
      'Organisational change initiatives requiring stakeholder analysis',
      'Product roadmap prioritisation across competing features and constraints',
      'Architecture reviews where multiple evaluation frameworks exist',
    ],
    tips: [
      'The phrase "might be helpful...but feel free to use alternative approaches" is crucial — do not omit it',
      'List 3–6 items/components for Claude to evaluate; more than 8 dilutes the analysis depth',
      'Specify 4–5 key considerations to ensure important dimensions are not overlooked',
      'Asking Claude to "explore multiple options before developing a final recommendation" activates deeper reasoning',
    ],
    fields: [
      {
        id: 'role',
        label: 'Your Role',
        type: 'text',
        placeholder: 'cloud migration advisor',
        required: true,
        hint: 'The advisory or expert role you want Claude to take',
      },
      {
        id: 'organization',
        label: 'Organisation Type',
        type: 'text',
        placeholder: "a retail company's digital transformation",
        required: false,
        hint: 'The organisation or client being advised',
      },
      {
        id: 'subject',
        label: 'Subject to Analyse',
        type: 'text',
        placeholder: 'their application landscape',
        required: true,
        hint: 'What are you asking Claude to analyse?',
      },
      {
        id: 'goal',
        label: 'Goal / Deliverable',
        type: 'text',
        placeholder: 'a comprehensive migration strategy',
        required: false,
        hint: 'What should the analysis produce?',
      },
      {
        id: 'items',
        label: 'Items / Components',
        type: 'textarea',
        placeholder: 'E-commerce platform (custom-built, 10 years old, Java-based)\nInventory management system (Oracle-based)\nCRM solution (Salesforce, heavily customized)\nData warehouse (on-premises Hadoop cluster)\nPoint-of-sale system (legacy .NET application)',
        required: true,
        hint: 'List each item on a new line',
      },
      {
        id: 'considerations',
        label: 'Key Considerations',
        type: 'textarea',
        placeholder: 'Business criticality and risk tolerance\nTechnical complexity and interdependencies\nSkills available in the organisation\nTimeline constraints (complete within 18 months)\nFuture scalability requirements',
        required: false,
        hint: 'Analytical dimensions to consider (one per line)',
      },
      {
        id: 'framework_name',
        label: 'Suggested Framework',
        type: 'text',
        placeholder: 'AWS Migration Evaluation Framework with its 6 R\'s (Rehost, Replatform, Repurchase, Refactor, Retire, Retain)',
        required: false,
        hint: 'Named framework to suggest (leave blank to omit)',
      },
    ],
    template(v) {
      const org = v.organization ? ` supporting ${v.organization}` : '';
      const goal = v.goal || 'a comprehensive analysis';
      const itemLines = v.items.split('\n').filter(l => l.trim()).map(l => `- ${l.trim()}`).join('\n');
      const considerLines = v.considerations
        ? v.considerations.split('\n').filter(l => l.trim()).map(l => `- ${l.trim()}`).join('\n')
        : '';
      const frameworkNote = v.framework_name
        ? `\nThe ${v.framework_name} might be helpful to structure your thinking, but feel free to use alternative approaches if you see a better way to analyze this.`
        : '';
      return `As ${v.role}${org}, I'd like you to thoroughly analyze ${v.subject} and develop ${goal}.

The following items are in scope:
${itemLines}
${considerLines ? `\nIn your analysis, consider:\n${considerLines}` : ''}${frameworkNote}

Please explore multiple options for each item before developing your final recommendations.`;
    },
    example: {
      label: 'Retail Cloud Migration',
      inputs: {
        role: 'cloud migration advisor',
        organization: "a retail company's digital transformation",
        subject: 'their application landscape',
        goal: 'a comprehensive migration strategy',
        items: 'E-commerce platform (custom-built, 10 years old, Java-based)\nInventory management system (Oracle-based)\nCRM solution (Salesforce, heavily customized)\nData warehouse (on-premises Hadoop cluster)\nPoint-of-sale system (legacy .NET application)',
        considerations: 'Business criticality and risk tolerance\nTechnical complexity and interdependencies\nSkills available in the organisation\nTimeline constraints (complete migration within 18 months)\nFuture scalability requirements',
        framework_name: "AWS Migration Evaluation Framework with its 6 R's (Rehost, Replatform, Repurchase, Refactor, Retire, Retain)",
      },
    },
  },

  {
    id: 'outline-first-content',
    name: 'Outline-First Content Pattern',
    category: 'Core Frameworks',
    icon: 'view_agenda',
    tagline: 'Plan structure before writing — single prompt, two-phase output',
    description: 'The Outline-First Content Pattern asks Claude to plan the most logical structure for long-form content before writing it. With extended thinking enabled, planning happens naturally in the reasoning phase, producing coherent, well-structured output without needing to split into separate "outline" and "writing" prompts.',
    howItHelps: 'Long-form content generation often fails because structure is chosen ad hoc during writing. By explicitly asking Claude to "take time to consider the most logical structure" first, you activate the planning phase of extended thinking. The resulting content has better information flow, fewer redundant sections, and a clearer narrative arc.',
    scenarios: [
      'Technical deployment guides that mix conceptual explanations with step-by-step procedures',
      'White papers requiring a logical progression from problem to solution',
      'Training materials for new team members covering complex systems',
      'Architecture documentation with both overview and deep-dive sections',
      'Blog posts or articles requiring a coherent narrative thread',
      'Internal runbooks where procedure order matters for safe execution',
    ],
    tips: [
      'You do NOT need separate "outline" and "writing" prompts — extended thinking handles planning internally',
      'The phrase "take time to consider the most logical structure" is the key activating phrase',
      'Specify both "understand the why" and "execute the how" goals to get concept + procedure balance',
      'Quality criteria at the end anchor the output level — include "technically precise" for technical content',
    ],
    fields: [
      {
        id: 'content_type',
        label: 'Content Type',
        type: 'text',
        placeholder: 'deployment guide',
        required: true,
        hint: 'The type of content to produce (guide, white paper, report, etc.)',
      },
      {
        id: 'audience',
        label: 'Target Audience',
        type: 'text',
        placeholder: 'enterprise IT team',
        required: true,
        hint: 'Who will read this content?',
      },
      {
        id: 'topics',
        label: 'Topics to Cover',
        type: 'textarea',
        placeholder: 'Control Tower account structure\nGuardrail implementation\nAccount provisioning workflows\nFederation with corporate Active Directory\nOngoing governance processes',
        required: true,
        hint: 'List each topic on a new line',
      },
      {
        id: 'structural_goal',
        label: 'Structural Goal',
        type: 'text',
        placeholder: 'separate conceptual understanding from step-by-step procedures',
        required: false,
        hint: 'How should the content be organised at a high level?',
      },
      {
        id: 'quality_criteria',
        label: 'Quality Criteria',
        type: 'textarea',
        placeholder: 'Technically precise with accurate AWS service references\nInclude actual CLI commands or CloudFormation snippets where appropriate\nAccessible to IT staff who understand enterprise systems but may be new to AWS',
        required: false,
        hint: 'Standards the final content should meet (one per line)',
      },
    ],
    template(v) {
      const topicLines = v.topics.split('\n').filter(l => l.trim()).map(l => `- ${l.trim()}`).join('\n');
      const structGoal = v.structural_goal
        ? `\nThink about how to organize this information to ${v.structural_goal}, making it easy for ${v.audience} to both understand the concepts and execute the steps.`
        : '';
      let qualityBlock = '';
      if (v.quality_criteria) {
        const criteria = v.quality_criteria.split('\n').filter(l => l.trim()).map(l => `- ${l.trim()}`).join('\n');
        qualityBlock = `\n\nThe final ${v.content_type} should:\n${criteria}`;
      }
      return `I need a ${v.content_type} for our ${v.audience}.

Please take time to consider the most logical structure for this ${v.content_type} that will help our team understand both the concepts and practical steps.

The ${v.content_type} needs to cover:
${topicLines}
${structGoal}${qualityBlock}`;
    },
    example: {
      label: 'AWS Control Tower Deployment Guide',
      inputs: {
        content_type: 'deployment guide',
        audience: 'enterprise IT team',
        topics: 'Control Tower account structure\nGuardrail implementation\nAccount provisioning workflows\nFederation with corporate Active Directory\nOngoing governance processes',
        structural_goal: 'separate conceptual understanding from step-by-step procedures',
        quality_criteria: 'Technically precise with accurate AWS service references\nInclude actual CLI commands or CloudFormation snippets where appropriate\nAccessible to IT staff who understand enterprise systems but may be new to AWS',
      },
    },
  },

  {
    id: 'hybrid-prompt',
    name: 'Hybrid Prompt Pattern',
    category: 'Core Frameworks',
    icon: 'merge_type',
    tagline: 'Goldilocks zone — structured enough to guide, open enough to innovate',
    description: 'The Hybrid Prompt Pattern balances structure and creative freedom. It provides context, a general thinking directive, a clear problem statement, a key considerations list, and an explicit invitation to explore unconventional approaches. Best for complex design and decision-making tasks with multiple requirements and creative potential.',
    howItHelps: 'Over-constrained prompts produce formulaic answers. Under-constrained prompts produce unfocused answers. The Hybrid Pattern threads the needle: the "key considerations" list ensures comprehensive coverage, while "don\'t feel limited to conventional patterns" gives Claude permission to synthesise novel solutions across its full knowledge base.',
    scenarios: [
      'Cloud architecture design for complex systems with multiple competing requirements',
      'HIPAA-compliant healthcare data platforms requiring security + performance balance',
      'Multi-tenant SaaS architecture with isolation, scalability, and cost constraints',
      'Platform engineering decisions where multiple valid architectural patterns exist',
      'Strategic technology choices requiring both technical depth and business context',
      'Any design task where you want Claude to surprise you with an unconventional approach',
    ],
    tips: [
      'The phrase "don\'t feel limited to conventional patterns" is essential — it unlocks creative architectural thinking',
      'List 4–6 dimensions to balance; fewer produces shallow analysis, more becomes over-prescriptive',
      'Requirements (must-haves) are distinct from considerations (should-haves) — keep them separate',
      'End with "provide a recommended architecture with justification" to get a concrete deliverable, not just exploration',
    ],
    fields: [
      {
        id: 'role',
        label: 'Role / Scenario',
        type: 'textarea',
        placeholder: "You're architecting a cloud-based health data platform on AWS for a hospital network that handles sensitive patient information.",
        required: true,
        hint: 'The role and scenario description',
      },
      {
        id: 'task',
        label: 'Task',
        type: 'text',
        placeholder: 'designing a HIPAA-compliant solution',
        required: true,
        hint: 'What is Claude designing, creating, or developing?',
      },
      {
        id: 'dimensions',
        label: 'Dimensions to Balance',
        type: 'textarea',
        placeholder: 'security\nperformance\nscalability\ncost considerations',
        required: false,
        hint: 'Key trade-off dimensions (one per line)',
      },
      {
        id: 'requirements',
        label: 'Requirements',
        type: 'textarea',
        placeholder: 'Ingest data from various hospital systems (EHR, imaging, lab)\nStore approximately 5PB of data with 30% annual growth\nSupport real-time analytics for clinical decision support\nMaintain audit trails for all access to PHI',
        required: true,
        hint: 'Must-have functional requirements (one per line)',
      },
      {
        id: 'considerations',
        label: 'Key Design Considerations',
        type: 'textarea',
        placeholder: 'Data encryption approaches (at-rest and in-transit)\nAuthentication and authorization mechanisms\nNetwork security architecture\nStorage tiers for different data types and access patterns\nScalable analytics capabilities\nDisaster recovery and business continuity',
        required: false,
        hint: 'Analytical dimensions to cover (one per line)',
      },
    ],
    template(v) {
      const dims = v.dimensions
        ? v.dimensions.split('\n').filter(l => l.trim()).map(l => l.trim()).join(', ')
        : 'multiple competing dimensions';
      const reqLines = v.requirements.split('\n').filter(l => l.trim()).map(l => `- ${l.trim()}`).join('\n');
      const conLines = v.considerations
        ? v.considerations.split('\n').filter(l => l.trim()).map(l => `- ${l.trim()}`).join('\n')
        : '';
      return `${v.role}

Think deeply about ${v.task} that effectively balances ${dims}.

The solution needs to:
${reqLines}
${conLines ? `\nConsider these key aspects in your design:\n${conLines}\n` : ''}
Explore different architectural approaches that might address these requirements. Don't feel limited to conventional patterns if you see opportunities for innovative approaches that could better serve this use case.

Provide a recommended architecture with justification for your key design decisions.`;
    },
    example: {
      label: 'Healthcare Data Platform',
      inputs: {
        role: "You're architecting a cloud-based health data platform on AWS for a hospital network that handles sensitive patient information.",
        task: 'designing a HIPAA-compliant solution',
        dimensions: 'security\nperformance\nscalability\ncost considerations',
        requirements: 'Ingest data from various hospital systems (EHR, imaging, lab)\nStore approximately 5PB of data with 30% annual growth\nSupport real-time analytics for clinical decision support\nMaintain audit trails for all access to PHI',
        considerations: 'Data encryption approaches (at-rest and in-transit)\nAuthentication and authorization mechanisms\nNetwork security architecture\nStorage tiers for different data types and access patterns\nScalable analytics capabilities\nDisaster recovery and business continuity',
      },
    },
  },

  // ── TECHNICAL PROBLEM-SOLVING ───────────────────────────────────────

  {
    id: 'debugging-prompt',
    name: 'Debugging Prompt',
    category: 'Technical Problem-Solving',
    icon: 'bug_report',
    tagline: 'Persona + systematic steps + synthesis for root-cause diagnosis',
    description: 'The Debugging Prompt combines three elements: a domain expert persona to focus Claude\'s knowledge, a step-by-step directive to enforce systematic analysis, and a synthesis request for the most likely cause and fix. This structure is highly effective for infrastructure and connectivity issues.',
    howItHelps: 'Setting a specific persona (e.g., "AWS Cloud Support Engineer") activates the relevant knowledge domain. The "one by one" directive prevents Claude from jumping to the most obvious answer. The synthesis request at the end forces a concrete recommendation rather than a list of possibilities.',
    scenarios: [
      'EC2 instances unable to connect to RDS databases across availability zones',
      'Intermittent connection timeouts between microservices in a VPC',
      'Security group or network ACL misconfigurations causing blocked traffic',
      'DNS resolution failures in complex multi-account AWS setups',
      'Application load balancer health check failures with healthy backend instances',
      'TLS/certificate errors in API Gateway or CloudFront distributions',
    ],
    tips: [
      'The more specific the persona, the more focused the analysis — "AWS Network Specialist" beats "cloud engineer"',
      '"Walk through the troubleshooting steps one by one" is the key phrase that enforces systematic analysis',
      'Include the actual error message or symptom verbatim — Claude uses the exact wording to diagnose',
      'List the specific infrastructure areas to scope the analysis and avoid irrelevant suggestions',
    ],
    fields: [
      {
        id: 'persona',
        label: 'Expert Persona',
        type: 'text',
        placeholder: 'AWS Cloud Support Engineer',
        required: true,
        hint: 'The domain expert role for Claude to inhabit',
      },
      {
        id: 'issue_description',
        label: 'Issue Description',
        type: 'textarea',
        placeholder: 'I have an EC2 instance that keeps timing out when connecting to an RDS database.',
        required: true,
        hint: 'Describe the exact symptom and what you have tried',
      },
      {
        id: 'context',
        label: 'Environment / Context',
        type: 'textarea',
        placeholder: 'EC2 is in a public subnet, RDS is in a private subnet, same VPC. The application uses port 5432 (PostgreSQL). Issue started after a recent VPC peering change.',
        required: false,
        hint: 'Configuration details, recent changes, environment specifics',
      },
      {
        id: 'scope',
        label: 'Areas to Investigate',
        type: 'text',
        placeholder: 'network configuration, security groups, and any other potential issues',
        required: false,
        hint: 'Comma-separated list of investigation areas',
      },
    ],
    template(v) {
      const ctx = v.context ? `\n\n${v.context}` : '';
      const scope = v.scope || 'network configuration, security groups, and any other potential issues';
      return `You're ${v.persona}. ${v.issue_description}${ctx}

Walk through the troubleshooting steps one by one.
Consider ${scope}.

After analyzing, give me the most likely cause and a recommended fix.`;
    },
    example: {
      label: 'EC2 to RDS Connection Timeout',
      inputs: {
        persona: 'AWS Cloud Support Engineer',
        issue_description: 'I have an EC2 instance that keeps timing out when connecting to an RDS database.',
        context: 'The EC2 instance is in a public subnet and the RDS instance is in a private subnet, both in the same VPC. The application connects on port 5432 (PostgreSQL). The issue started after a recent security group update.',
        scope: 'network configuration, security groups, route tables, and NACLs',
      },
    },
  },

  {
    id: 'code-generation',
    name: 'Code Generation Template',
    category: 'Technical Problem-Solving',
    icon: 'code',
    tagline: 'Pre-thinking + complete solution with error handling and examples',
    description: 'The Code Generation Template uses a "before writing any code" pre-reasoning section to force anticipatory thinking about edge cases, performance, and maintainability before any implementation begins. This mirrors how experienced developers design before coding.',
    howItHelps: 'Most code generation failures happen because Claude starts writing before thinking through edge cases. The pre-thinking directive forces Claude to spend its reasoning budget on design first. The result is more robust code with fewer hidden bugs, better error handling, and clearer structure.',
    scenarios: [
      'Data processing scripts that must handle empty inputs and large files gracefully',
      'API integration code where error handling and retry logic are critical',
      'Infrastructure automation scripts where partial failure must be handled safely',
      'Utility functions used across a codebase where edge cases matter',
      'Parsing or transformation code with complex input validation requirements',
      'Performance-sensitive code paths where algorithmic choices impact throughput',
    ],
    tips: [
      'The "Before writing any code:" section is the most important part — do not skip it',
      'Ask for examples showing how to use the code — they reveal hidden assumptions in the API design',
      '"Clear comments explaining your approach" signals documentation as a first-class concern',
      'Specify the language and any framework constraints in the requirement to avoid assumptions',
    ],
    fields: [
      {
        id: 'language',
        label: 'Programming Language',
        type: 'text',
        placeholder: 'Python 3.11',
        required: true,
        hint: 'The language and version (e.g. Python 3.11, TypeScript 5, Go 1.22)',
      },
      {
        id: 'requirement',
        label: 'Requirement / Task Description',
        type: 'textarea',
        placeholder: 'A function that reads a CSV file from S3, validates each row against a schema, and writes valid rows to DynamoDB while logging invalid rows to CloudWatch.',
        required: true,
        hint: 'Describe what the code should do with relevant constraints',
      },
    ],
    template(v) {
      return `Write ${v.language} code for: ${v.requirement}

Before writing any code:
1. Identify potential edge cases and error conditions
2. Consider performance implications for large inputs
3. Think about how to make the code maintainable

Then provide a complete solution with:
- Comprehensive error handling
- Input validation
- Clear comments explaining your approach
- Examples showing how to use the code`;
    },
    example: {
      label: 'S3 CSV to DynamoDB Pipeline',
      inputs: {
        language: 'Python 3.11',
        requirement: 'A function that reads a CSV file from S3, validates each row against a provided JSON schema, writes valid rows to DynamoDB using batch_writer, and logs invalid rows with their validation errors to CloudWatch Logs.',
      },
    },
  },

  {
    id: 'prescriptive-analysis',
    name: 'Prescriptive Instruction Style',
    category: 'Technical Problem-Solving',
    icon: 'rule',
    tagline: 'Exact numeric outputs and specific formats when precision is mandatory',
    description: 'The Prescriptive Instruction Style uses numbered steps with exact quantity requirements (e.g., "identify at least 3", "list exactly 5") and specific output formats (e.g., tables, calculations). Use only when precise numeric outputs and structured deliverables are mandatory business requirements.',
    howItHelps: 'When a deliverable has strict format requirements — a table comparing exactly 5 solutions, a calculation with specific metrics, a ranked list with a fixed number of items — prescriptive instructions remove ambiguity about what "done" looks like. This is useful for generating artifacts that feed into other systems or processes.',
    scenarios: [
      'Competitive analysis requiring exactly N options in a comparison table',
      'Budget proposals needing itemised cost breakdowns in a specific format',
      'Risk assessments requiring exactly three categories with severity ratings',
      'Technical RFP responses that must follow a specified section structure',
      'Regulatory compliance documents with mandated section headings',
      'Automated content generation pipelines where output format is consumed programmatically',
    ],
    tips: [
      'Use this pattern sparingly — over-prescription constrains Claude\'s reasoning quality',
      'Explicit quantity requirements ("exactly 5", "at least 3") reduce post-processing iteration',
      'Include a table request when comparing multiple options — Claude produces clean markdown tables',
      'Always pair numeric constraints with a "justify" or "explain" step to get reasoning, not just lists',
    ],
    fields: [
      {
        id: 'problem_domain',
        label: 'Problem Domain',
        type: 'text',
        placeholder: 'urban traffic congestion',
        required: true,
        hint: 'The subject area being analysed',
      },
      {
        id: 'problem_statement',
        label: 'Problem Statement',
        type: 'textarea',
        placeholder: 'The city centre experiences severe traffic congestion during peak hours. Budget is limited to $2M. Solutions must reduce traffic by at least 20%.',
        required: true,
        hint: 'Full problem description with constraints and budget',
      },
      {
        id: 'step_count',
        label: 'Number of Output Steps',
        type: 'number',
        default: '6',
        required: false,
        hint: 'How many numbered analysis steps (1–20)',
      },
    ],
    template(v) {
      const steps = parseInt(v.step_count) || 6;
      const domain = v.problem_domain;
      return `Analyze this ${domain} problem using the following steps:

${v.problem_statement}

${Array.from({ length: steps }, (_, i) => {
  const defaults = [
    `Identify at least 3 main causes of the problem`,
    `List exactly 5 potential solutions that fit the constraints`,
    `Calculate the estimated impact for each solution`,
    `Create a table comparing all solutions by cost, timeline, and impact`,
    `Select the top solution and justify your choice`,
    `Outline an implementation plan with specific milestones`,
  ];
  return `${i + 1}. ${defaults[i] || `Provide additional analysis for step ${i + 1}`}`;
}).join('\n')}`;
    },
    example: {
      label: 'Urban Traffic Congestion Analysis',
      inputs: {
        problem_domain: 'urban traffic congestion',
        problem_statement: 'The city centre experiences severe traffic congestion during peak hours (7–9 AM and 5–7 PM). The available budget is $2M. Solutions must reduce peak-hour traffic by at least 20% within 12 months.',
        step_count: '6',
      },
    },
  },

  // ── BUSINESS ANALYSIS ───────────────────────────────────────────────

  {
    id: 'swot-analysis',
    name: 'SWOT Analysis',
    category: 'Business Analysis',
    icon: 'grid_view',
    tagline: 'Structured strengths/weaknesses/opportunities/threats with brainstorm permission',
    description: 'A parameterised SWOT analysis prompt that sets an expert persona, describes the scenario, and explicitly invites exploratory brainstorming before finalising each category. The "feel free to brainstorm" phrase is a deliberate meta-instruction that diversifies the analysis beyond surface-level observations.',
    howItHelps: 'Standard SWOT prompts produce generic lists. Adding "feel free to brainstorm multiple factors in each category before finalising your response" activates extended thinking for each quadrant, resulting in more nuanced and specific insights rather than textbook-level observations.',
    scenarios: [
      'New product launches requiring an honest internal capability assessment',
      'Competitive positioning analysis before entering a new market',
      'Technology adoption decisions where change management risks exist',
      'Partnership or acquisition evaluations requiring multi-angle assessment',
      'Departmental capability reviews for strategic planning sessions',
      'Cloud service migration decisions with vendor lock-in considerations',
    ],
    tips: [
      '"Feel free to brainstorm multiple factors before finalising" is the key phrase — always include it',
      'Be specific about the scenario — vague scenarios produce generic SWOT results',
      'The industry context anchors Claude\'s analysis to relevant competitive and regulatory factors',
      'Ask for "clear recommendations with rationale" at the end to convert analysis into action',
    ],
    fields: [
      {
        id: 'industry_context',
        label: 'Industry Context',
        type: 'text',
        placeholder: 'a mid-sized e-commerce retailer in the fashion industry',
        required: false,
        hint: 'Industry or market context for the analysis',
      },
      {
        id: 'scenario',
        label: 'Scenario',
        type: 'textarea',
        placeholder: 'The company is considering launching a mobile-first shopping app to compete with Shein and Zara. They have strong brand recognition but limited mobile development capabilities.',
        required: true,
        hint: 'The specific situation to analyse',
      },
      {
        id: 'framework_instruction',
        label: 'Analysis Framework',
        type: 'text',
        placeholder: 'Perform a SWOT analysis identifying: Strengths, Weaknesses, Opportunities, and Threats',
        required: false,
        hint: 'Override the default SWOT instruction if needed',
      },
    ],
    template(v) {
      const ctx = v.industry_context ? ` advising ${v.industry_context}` : '';
      const framework = v.framework_instruction || 'Perform a SWOT analysis identifying: Strengths, Weaknesses, Opportunities, and Threats';
      return `Act as a senior AWS Solutions Architect${ctx} on the following scenario:

${v.scenario}

${framework}

After your analysis, provide clear recommendations with rationale.
Feel free to brainstorm multiple factors in each category before finalizing your response.`;
    },
    example: {
      label: 'E-commerce Mobile App Launch',
      inputs: {
        industry_context: 'a mid-sized e-commerce retailer in the fashion industry',
        scenario: 'The company is considering launching a mobile-first shopping app to compete with fast-fashion platforms. They have strong brand recognition and an existing customer base but limited mobile development capabilities and no current app infrastructure.',
        framework_instruction: 'Perform a SWOT analysis identifying: Strengths, Weaknesses, Opportunities, and Threats',
      },
    },
  },

  {
    id: 'cost-benefit',
    name: 'Cost-Benefit Analysis',
    category: 'Business Analysis',
    icon: 'balance',
    tagline: 'Four-dimension financial analysis — costs, operational costs, benefits, ROI',
    description: 'A structured cost-benefit analysis that evaluates each option across four dimensions: implementation costs, operational costs, projected benefits, and ROI timeline. The framework ensures no financial dimension is overlooked while remaining flexible enough to accommodate non-financial factors.',
    howItHelps: 'Ad hoc cost-benefit analyses often miss operational costs or fail to quantify benefits concretely. The four-dimension structure forces comprehensive coverage. Pairing it with a senior advisor persona ensures the analysis reflects real-world business constraints rather than theoretical financial models.',
    scenarios: [
      'Build vs. buy decisions for internal tooling or SaaS subscriptions',
      'Cloud vs. on-premises hosting decisions with total-cost-of-ownership analysis',
      'Staffing vs. automation tradeoffs for operational processes',
      'Database technology selection with performance and licensing cost comparisons',
      'Managed service vs. self-hosted infrastructure for core platform components',
      'Consulting engagement vs. internal project resource allocation',
    ],
    tips: [
      'List 2–4 options for comparison — more than 4 dilutes the analysis depth per option',
      'The four-dimension structure (implementation, operational, benefits, ROI) should be explicit in your request',
      'Include business context to get realistic benefit projections rather than best-case estimates',
      'Ask for a ranked recommendation at the end to force a concrete decision, not just a comparison',
    ],
    fields: [
      {
        id: 'subject',
        label: 'Subject of Analysis',
        type: 'text',
        placeholder: 'database platform selection',
        required: true,
        hint: 'What decision is being evaluated?',
      },
      {
        id: 'options',
        label: 'Options to Compare',
        type: 'textarea',
        placeholder: 'Self-managed PostgreSQL on EC2\nAmazon RDS for PostgreSQL\nAmazon Aurora PostgreSQL',
        required: true,
        hint: 'List each option on a new line',
      },
      {
        id: 'context',
        label: 'Business Context',
        type: 'textarea',
        placeholder: 'We have a team of 3 DBAs, process 10M transactions/day, and need 99.99% availability. Current annual database costs are $180K.',
        required: false,
        hint: 'Team size, scale, current costs, constraints',
      },
    ],
    template(v) {
      const optLines = v.options.split('\n').filter(l => l.trim()).map(l => `- ${l.trim()}`).join('\n');
      const ctx = v.context ? `\n\nContext: ${v.context}` : '';
      return `Perform a cost-benefit analysis for ${v.subject}.

Options to evaluate:
${optLines}${ctx}

For each option, analyze:
1. Implementation costs (initial investment, migration, training)
2. Operational costs (ongoing licensing, infrastructure, staffing)
3. Projected benefits (performance gains, risk reduction, productivity)
4. ROI timeline (when does the investment break even?)

After your analysis, provide a ranked recommendation with rationale.`;
    },
    example: {
      label: 'Database Platform Selection',
      inputs: {
        subject: 'database platform selection for our transaction processing system',
        options: 'Self-managed PostgreSQL on EC2\nAmazon RDS for PostgreSQL\nAmazon Aurora PostgreSQL Serverless v2',
        context: 'We have a team of 3 DBAs, process 10M transactions per day, and require 99.99% availability. Current annual database infrastructure costs are approximately $180K. We expect 40% data growth over the next two years.',
      },
    },
  },

  {
    id: 'aws-migration-6r',
    name: 'AWS 6 R\'s Migration Analysis',
    category: 'Business Analysis',
    icon: 'cloud_sync',
    tagline: 'Classify each workload across Rehost, Replatform, Repurchase, Refactor, Retire, Retain',
    description: 'A structured cloud migration analysis using the AWS Migration Evaluation Framework\'s 6 R\'s (Rehost, Replatform, Repurchase, Refactor, Retire, Retain). Following the Framework-Based Analysis pattern, the 6 R\'s are presented as a helpful lens rather than a mandatory straitjacket.',
    howItHelps: 'Migration decisions are often made too broadly ("lift and shift everything") or without considering all six strategies. This prompt forces per-workload analysis against all six strategies, revealing opportunities to retire unused systems, repurchase as SaaS, or target refactoring effort where it generates the most value.',
    scenarios: [
      'Enterprise data centre migrations with heterogeneous application portfolios',
      'Merger and acquisition integration requiring rationalisation of duplicate systems',
      'Legacy modernisation programmes with constrained migration timelines',
      'Cost-reduction initiatives looking to retire or consolidate underused applications',
      'Platform engineering teams assessing microservices migration candidates',
      'Regulatory-driven migrations requiring workload segregation by compliance zone',
    ],
    tips: [
      'Include business criticality in your workload descriptions to influence Refactor vs. Rehost decisions',
      'Listing 4–8 workloads produces the best depth-per-workload balance',
      'The "explore multiple options before final recommendation" phrase prevents premature classification',
      'Ask for a migration roadmap at the end to sequence the workloads by risk and complexity',
    ],
    fields: [
      {
        id: 'role',
        label: 'Advisor Role',
        type: 'text',
        placeholder: 'cloud migration advisor',
        required: false,
        hint: 'Advisory role for Claude (default: cloud migration advisor)',
      },
      {
        id: 'organization',
        label: 'Organisation Description',
        type: 'text',
        placeholder: "a retail company's digital transformation",
        required: false,
        hint: 'Brief description of the organisation being advised',
      },
      {
        id: 'applications',
        label: 'Applications / Workloads',
        type: 'textarea',
        placeholder: 'E-commerce platform (custom-built, 10 years old, Java-based, business-critical)\nInventory management system (Oracle-based, moderate complexity)\nCRM solution (Salesforce, heavily customized)\nData warehouse (on-premises Hadoop cluster)\nPoint-of-sale system (legacy .NET application)',
        required: true,
        hint: 'List each workload on a new line with key characteristics',
      },
      {
        id: 'considerations',
        label: 'Key Considerations',
        type: 'textarea',
        placeholder: 'Business criticality and risk tolerance\nTechnical complexity and interdependencies\nTimeline constraints (complete within 18 months)\nTeam skills and cloud expertise\nCompliance and regulatory requirements',
        required: false,
        hint: 'Constraints and priorities that should influence decisions (one per line)',
      },
    ],
    template(v) {
      const role = v.role || 'cloud migration advisor';
      const org = v.organization ? ` supporting ${v.organization}` : '';
      const appLines = v.applications.split('\n').filter(l => l.trim()).map(l => `- ${l.trim()}`).join('\n');
      const conLines = v.considerations
        ? '\n\nIn your analysis, consider:\n' + v.considerations.split('\n').filter(l => l.trim()).map(l => `- ${l.trim()}`).join('\n')
        : '';
      return `As a ${role}${org}, I'd like you to thoroughly analyze the following application portfolio and develop a comprehensive cloud migration strategy.

Applications in scope:
${appLines}${conLines}

The AWS Migration Evaluation Framework with its 6 R's (Rehost, Replatform, Repurchase, Refactor, Retire, Retain) might be helpful to structure your thinking, but feel free to use alternative approaches if you see a better way to analyze this portfolio.

Please explore multiple migration options for each application before developing your final recommendation roadmap.`;
    },
    example: {
      label: 'Retail Application Portfolio Migration',
      inputs: {
        role: 'cloud migration advisor',
        organization: "a retail company's digital transformation initiative",
        applications: 'E-commerce platform (custom-built, 10 years old, Java-based, business-critical)\nInventory management system (Oracle EBS, moderate complexity)\nCRM solution (Salesforce, heavily customised with integrations)\nData warehouse (on-premises Hadoop cluster, 50TB)\nPoint-of-sale system (legacy .NET 4.5 application)',
        considerations: 'Business criticality and risk tolerance\nTechnical complexity and interdependencies\nTeam skills (5 Java developers, 2 DBAs, limited cloud expertise)\nTimeline constraints (complete migration within 18 months)\nFuture scalability requirements for 3x growth',
      },
    },
  },

  // ── CONTENT GENERATION ──────────────────────────────────────────────

  {
    id: 'outline-first-generation',
    name: 'Outline-First Content Generation',
    category: 'Content Generation',
    icon: 'article',
    tagline: 'First outline, then write — mandatory two-phase sequencing',
    description: 'This template enforces a two-phase content generation sequence: "First, create a detailed outline... Then, write the complete content." The sequential directive ensures Claude plans the architecture of the piece before committing to prose, resulting in better-organised and more comprehensive output.',
    howItHelps: 'The word "First" followed by "Then" creates a mandatory two-phase sequence: outline generation (planning) before prose writing. Specifying section-level requirements (headings, examples, takeaways) sets quality expectations without dictating content. The result is content that flows logically from one section to the next.',
    scenarios: [
      'Technical blog posts that must cover a topic comprehensively without repetition',
      'Documentation covering a new framework or technology for a developer audience',
      'Tutorial content that needs both conceptual introduction and practical steps',
      'Marketing whitepapers requiring a persuasive narrative arc',
      'Educational course modules needing a clear learning progression',
      'Long-form newsletter issues covering multiple related topics cohesively',
    ],
    tips: [
      '"First create a detailed outline... Then write" is the essential two-phase trigger phrase',
      'Specifying section requirements (headings, examples, takeaways) sets quality without over-constraining content',
      '"Engaging introductory sentences" and "actionable takeaways" are the most impactful quality directives',
      'Pair with a specific audience description to calibrate language complexity and assumed knowledge level',
    ],
    fields: [
      {
        id: 'content_type',
        label: 'Content Type',
        type: 'text',
        placeholder: 'technical blog post',
        required: true,
        hint: 'Type of content (blog post, guide, tutorial, whitepaper, etc.)',
      },
      {
        id: 'topic',
        label: 'Topic',
        type: 'textarea',
        placeholder: 'implementing serverless event-driven architectures on AWS using Lambda, EventBridge, and SQS',
        required: true,
        hint: 'The subject matter to cover',
      },
      {
        id: 'audience',
        label: 'Target Audience',
        type: 'text',
        placeholder: 'senior backend developers new to AWS serverless',
        required: false,
        hint: 'Who will read this content and what is their knowledge level?',
      },
    ],
    template(v) {
      const audience = v.audience || 'the target audience';
      return `Create a comprehensive ${v.content_type} about ${v.topic} for a ${audience} audience.

First, create a detailed outline with main sections and key points for each section.
Then, write the complete ${v.content_type} following that outline. Each section should have:
- Clear headings
- Engaging introductory sentences
- Concrete examples or data points
- Actionable takeaways

Ensure the content is well-organized, engaging, and provides practical value.`;
    },
    example: {
      label: 'Serverless Architecture Blog Post',
      inputs: {
        content_type: 'technical blog post',
        topic: 'implementing serverless event-driven architectures on AWS using Lambda, EventBridge, and SQS',
        audience: 'senior backend developers who are new to AWS serverless',
      },
    },
  },

  {
    id: 'creative-brainstorming',
    name: 'Creative Brainstorming',
    category: 'Content Generation',
    icon: 'lightbulb',
    tagline: 'Expansive idea generation with cross-domain inspiration and depth development',
    description: 'The Creative Brainstorming template invites expansive, unconventional thinking across a wide solution space before narrowing to the 3–5 most promising ideas for deeper development. The explicit invitation to consider cross-domain inspiration and novel combinations distinguishes this from simple list-generation.',
    howItHelps: '"Think expansively and consider unconventional approaches" is a meta-directive that opens Claude\'s generation to non-obvious inspiration. The four thinking directives (generate widely, cross-domain, novel combinations, evaluate promising) create a diverge-then-converge process that surfaces ideas standard prompting would miss.',
    scenarios: [
      'Workshop theme ideation where novelty differentiates the event',
      'Product feature brainstorming for a competitive market requiring innovation',
      'Community engagement strategies requiring approaches that stand out',
      'Marketing campaign concepts for a brand looking to break category norms',
      'Technical solution exploration before committing to an approach',
      'Naming or positioning exercises for new products or initiatives',
    ],
    tips: [
      '"Think expansively and consider unconventional approaches" is the key generative phrase',
      'Cross-domain inspiration often produces the most novel ideas — prompt Claude to look outside the industry',
      'Specifying "develop 3–5 of your best ideas into more detailed concepts" forces depth over breadth',
      'Clear constraints (budget, timeline, audience) paradoxically produce more creative ideas by forcing cleverness',
    ],
    fields: [
      {
        id: 'scenario',
        label: 'Scenario / Challenge',
        type: 'textarea',
        placeholder: 'A mid-sized city wants to increase community engagement with its public parks while addressing sustainability and technological integration.',
        required: true,
        hint: 'Describe the creative challenge in full context',
      },
      {
        id: 'constraints',
        label: 'Constraints / Requirements',
        type: 'textarea',
        placeholder: 'Proposals should be implementable within $500,000.\nSolutions should appeal to diverse age groups.\nPriority to ideas implementable within 12 months.',
        required: false,
        hint: 'Budget, timeline, audience, or other constraints (one per line)',
      },
    ],
    template(v) {
      const constraints = v.constraints
        ? '\n' + v.constraints.split('\n').filter(l => l.trim()).join('\n')
        : '';
      return `I need creative ideas for the following scenario:

${v.scenario}

Please think expansively and consider unconventional approaches. In your thinking:
- Generate a wide range of possibilities
- Consider cross-domain inspiration
- Think about how to combine different elements in novel ways
- Evaluate the most promising ideas in more depth
${constraints}
Develop 3-5 of your best ideas into more detailed concepts.`;
    },
    example: {
      label: 'Smart City Park Engagement',
      inputs: {
        scenario: 'A mid-sized city wants to increase community engagement with its public parks while addressing sustainability and technological integration.',
        constraints: 'Proposals should be implementable within $500,000.\nSolutions should appeal to diverse age groups from children to seniors.\nPriority to ideas implementable within 12 months.',
      },
    },
  },

  // ── CONTENT REFINEMENT ──────────────────────────────────────────────

  {
    id: 'iterative-refinement',
    name: 'Iterative Refinement',
    category: 'Content Refinement',
    icon: 'loop',
    tagline: 'Targeted feedback-driven improvement with seamless integration',
    description: 'The Iterative Refinement template takes existing content, specific feedback, and a list of improvement areas, and produces a refined version with all improvements integrated seamlessly. The "Return the complete refined content" directive prevents partial responses.',
    howItHelps: 'Vague feedback ("make this better") produces vague improvements. Structured feedback with specific improvement areas focuses Claude\'s revision effort. The "incorporated seamlessly" instruction ensures changes integrate with the existing voice and structure rather than being bolted on.',
    scenarios: [
      'Technical documentation that was correct but lacked clarity for the target audience',
      'Marketing copy that was too feature-focused and needed benefit reframing',
      'Executive presentations that were too detailed for the intended reading time',
      'API documentation that needed more concrete code examples and less theory',
      'Training materials that mixed conceptual and procedural content confusingly',
      'Proposal documents that needed stronger value proposition language',
    ],
    tips: [
      'Be specific in the feedback — "the second paragraph is too technical for sales readers" beats "simplify it"',
      'List 3–5 improvement areas maximum; more areas dilutes focus on each change',
      '"Return the complete refined content" prevents partial responses where only the changed sections are shown',
      'Consider multiple refinement passes for complex documents rather than one large overhaul',
    ],
    fields: [
      {
        id: 'content',
        label: 'Content to Refine',
        type: 'textarea',
        placeholder: 'Paste the content you want to improve here…',
        required: true,
        hint: 'The original content to be refined',
      },
      {
        id: 'feedback',
        label: 'Feedback / Direction',
        type: 'textarea',
        placeholder: 'The tone is too technical for our sales audience. The value proposition is buried in the third paragraph. The call-to-action is too weak.',
        required: true,
        hint: 'Specific feedback about what needs to change and why',
      },
      {
        id: 'improvement_areas',
        label: 'Specific Improvement Areas',
        type: 'textarea',
        placeholder: 'Simplify technical language in paragraphs 2 and 3\nMove the value proposition to the opening sentence\nStrengthen the call-to-action with specific next steps',
        required: false,
        hint: 'Targeted list of changes to make (one per line)',
      },
    ],
    template(v) {
      const areas = v.improvement_areas
        ? `\n\nImprove these specific areas:\n${v.improvement_areas}`
        : '';
      return `Review this content:

${v.content}

Based on this feedback:

${v.feedback}${areas}

Return the complete refined content with improvements incorporated seamlessly.`;
    },
    example: {
      label: 'Technical Blog Post Simplification',
      inputs: {
        content: 'Amazon DynamoDB is a fully managed NoSQL database service that provides fast and predictable performance with seamless scalability. DynamoDB lets you offload the administrative burdens of operating and scaling a distributed database, so that you don\'t have to worry about hardware provisioning, setup and configuration, replication, software patching, or cluster scaling.',
        feedback: 'This reads like AWS documentation copy-paste. Our audience is developers who need to understand when to use DynamoDB vs RDS, not what DynamoDB is. The tone is too formal and passive.',
        improvement_areas: 'Replace marketing language with concrete developer-relevant context\nAdd a "when to use DynamoDB" framing\nUse active voice throughout\nMake it conversational without losing technical accuracy',
      },
    },
  },

  {
    id: 'self-review',
    name: 'Self-Review Quality Control',
    category: 'Content Refinement',
    icon: 'fact_check',
    tagline: 'Meta-prompt: have Claude audit its own output against explicit criteria',
    description: 'The Self-Review Quality Control pattern asks Claude to evaluate content against a set of explicit review criteria, identifying strengths, areas for improvement, inconsistencies/gaps/errors, and suggestions for enhancement. It is a "meta-prompt" — Claude auditing rather than just producing.',
    howItHelps: 'Asking Claude to audit content forces a different cognitive mode than generation. The four-category structure (strengths, areas for improvement, inconsistencies/errors, suggestions) ensures the review is actionable and specific rather than generic praise. This is most effective after an initial generation pass.',
    scenarios: [
      'Verifying technical accuracy in architecture documentation before publishing',
      'Checking marketing content for brand voice consistency and clarity',
      'Auditing training materials for completeness and pedagogical soundness',
      'Reviewing API documentation for missing edge cases and error conditions',
      'Quality-checking AI-generated content before sending to clients',
      'Assessing proposals for logical gaps or unsupported claims',
    ],
    tips: [
      'Specify review criteria that are measurable — "uses active voice" is better than "sounds good"',
      'The four-category output structure (strengths, improvements, errors, suggestions) ensures actionable feedback',
      'Use after initial generation to catch issues before adding human editing effort',
      'Include domain-specific accuracy criteria (e.g., "all AWS service names are correctly spelled and capitalised")',
    ],
    fields: [
      {
        id: 'content',
        label: 'Content to Review',
        type: 'textarea',
        placeholder: 'Paste the content you want Claude to review here…',
        required: true,
        hint: 'The content to be evaluated',
      },
      {
        id: 'review_criteria',
        label: 'Review Criteria',
        type: 'textarea',
        placeholder: 'Technical accuracy: all AWS service names and limits are correct\nClarity: suitable for developers with 2+ years of AWS experience\nCompleteness: covers all six sections outlined in the brief\nTone: professional but not overly formal\nStructure: logical flow with clear section transitions',
        required: true,
        hint: 'List each evaluation criterion on a new line',
      },
    ],
    template(v) {
      const criteria = v.review_criteria.split('\n').filter(l => l.trim()).map(l => `- ${l.trim()}`).join('\n');
      return `Review this content:

${v.content}

Evaluate it against these criteria:

${criteria}

Identify:
1. Specific strengths of the content
2. Areas that need improvement
3. Any inconsistencies, gaps, or errors
4. Suggestions for enhancement

Provide a detailed analysis with specific examples.`;
    },
    example: {
      label: 'Architecture Document Quality Check',
      inputs: {
        content: 'Our new microservices architecture uses ECS Fargate for container orchestration. Each service has its own RDS instance for data isolation. Services communicate via REST APIs over HTTPS. We use CloudWatch for monitoring and SNS for alerts.',
        review_criteria: 'Technical accuracy: all AWS services and configurations are correctly described\nCompleteness: covers security, scalability, cost, and operational concerns\nClarity: understandable by a developer new to AWS microservices\nBest practices: aligns with AWS Well-Architected Framework principles\nPotential issues: flags any anti-patterns or risky architectural decisions',
      },
    },
  },

  // ── TECHNICAL DOCUMENTATION ─────────────────────────────────────────

  {
    id: 'aws-architecture-docs',
    name: 'AWS Architecture Documentation',
    category: 'Technical Documentation',
    icon: 'architecture',
    tagline: 'Structured seven-section architecture doc with prescribed format and tone',
    description: 'Generates comprehensive AWS architecture documentation following a prescribed seven-section structure: Introduction, Solution Overview, Architecture Components, Deployment Steps, Security Considerations, Cost Considerations, and Conclusion. Uses markdown formatting with code blocks for configuration examples.',
    howItHelps: 'Architecture documentation often lacks consistency and completeness. By prescribing the exact section structure and quality requirements, this template produces documentation that covers all stakeholder concerns — technical teams (deployment steps, components), security teams (security section), and leadership (overview, cost). The format mandate ensures code examples are properly formatted.',
    scenarios: [
      'New AWS solution documentation for handover to a client or operations team',
      'Internal runbooks for infrastructure that must onboard new team members',
      'Compliance documentation requiring structured evidence of security controls',
      'Architecture decision records with rationale and implementation guidance',
      'Partner/vendor-facing technical documentation for integration guides',
      'Post-migration documentation capturing the new state after a cloud migration',
    ],
    tips: [
      'List architecture components with their specific AWS service names for precise documentation',
      'Specify the audience clearly — "developers new to AWS" vs. "experienced solutions architects" changes depth',
      'The seven-section structure maps to common documentation review checklists — do not reorder arbitrarily',
      'Include "code blocks for configuration examples" in your request to get usable CLI/CloudFormation snippets',
    ],
    fields: [
      {
        id: 'solution_name',
        label: 'Solution / Project Name',
        type: 'text',
        placeholder: 'Multi-Region Active-Active DynamoDB Architecture',
        required: true,
        hint: 'The name of the solution being documented',
      },
      {
        id: 'audience',
        label: 'Target Audience',
        type: 'text',
        placeholder: 'enterprise IT teams new to AWS multi-region patterns',
        required: false,
        hint: 'Who will read and use this documentation?',
      },
      {
        id: 'component_list',
        label: 'Architecture Components',
        type: 'textarea',
        placeholder: 'Amazon DynamoDB Global Tables (primary data store)\nAWS Lambda (data processing and API layer)\nAmazon API Gateway (public API endpoint)\nAmazon CloudFront (global edge caching)\nAWS Route 53 (DNS failover routing)',
        required: true,
        hint: 'List each component on a new line with its role',
      },
    ],
    template(v) {
      const audience = v.audience || 'technical teams';
      const components = v.component_list.split('\n').filter(l => l.trim()).map(l => `- ${l.trim()}`).join('\n');
      return `You are an AWS Solutions Architect creating documentation for ${v.solution_name}.

Generate comprehensive technical documentation following this exact structure:

# ${v.solution_name}: Architecture Documentation

## 1. Introduction
- Purpose and scope
- Intended audience (${audience})
- Key terminology

## 2. Solution Overview
- Business context and requirements
- High-level architecture
- Key design decisions

## 3. Architecture Diagram & Components
${components}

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

Use markdown formatting with proper headings, code blocks for configuration examples, and bullet points for lists. Write in a clear, professional tone suitable for ${audience}. Include practical examples and best practices.`;
    },
    example: {
      label: 'Multi-Region DynamoDB Architecture',
      inputs: {
        solution_name: 'Multi-Region Active-Active DynamoDB Architecture',
        audience: 'enterprise IT teams migrating from on-premises databases',
        component_list: 'Amazon DynamoDB Global Tables (primary data store with multi-region replication)\nAWS Lambda (data processing triggers and API layer)\nAmazon API Gateway (RESTful public API endpoint)\nAmazon CloudFront (global edge caching and WAF integration)\nAWS Route 53 (latency-based and failover routing)',
      },
    },
  },

  {
    id: 'two-step-content',
    name: 'Two-Step Content Pipeline',
    category: 'Technical Documentation',
    icon: 'linear_scale',
    tagline: 'Generate outline first, then anchor full content generation to it',
    description: 'A two-step content generation pipeline that first produces a structured outline (Step 1), then uses the captured outline to generate comprehensive content anchored to that exact structure (Step 2). Separating outline and content generation produces more coherent long-form output than single-pass generation.',
    howItHelps: 'Long documents generated in a single prompt often drift structurally or run out of depth in later sections. By anchoring Step 2 to a captured outline, the content generation is constrained to the planned structure. This produces consistent heading depth, no missing sections, and more uniform coverage across all topics.',
    scenarios: [
      'AWS whitepapers requiring 10+ sections with consistent technical depth throughout',
      'Comprehensive how-to guides that need to follow a specific pedagogical sequence',
      'Technical reports where the structure must be approved before writing begins',
      'Documentation that needs review/approval of the outline before content investment',
      'Long-form educational content where section ordering determines learning effectiveness',
      'Any content generation task where you want to verify structure before committing to full writing',
    ],
    tips: [
      'Review and edit the generated outline before passing it to Step 2 — this is the value of the two-step approach',
      'The outline anchoring in Step 2 ("Follow the outline structure exactly") prevents structural drift',
      'You can refine the topic description in the outline before using it in Step 2',
      'For very long documents, consider generating one section at a time using the outline as the master plan',
    ],
    fields: [
      {
        id: 'content_type',
        label: 'Content Type',
        type: 'text',
        placeholder: 'whitepaper',
        required: true,
        hint: 'The type of content to generate (whitepaper, guide, tutorial, report, etc.)',
      },
      {
        id: 'topic',
        label: 'Topic',
        type: 'textarea',
        placeholder: 'serverless architecture patterns on AWS for enterprise applications',
        required: true,
        hint: 'The subject the content should comprehensively cover',
      },
    ],
    steps: [
      {
        label: 'Step 1 — Generate Outline',
        instruction: 'Send this prompt to Claude to generate a structured outline. Review and edit the outline if needed, then copy it and paste it below before continuing.',
        template(v) {
          return `Create a detailed outline for ${v.content_type || '[content type]'} about ${v.topic}.
Include main sections and subsections in a structured format.`;
        },
        capture: {
          id: 'outline',
          label: 'Generated Outline',
          placeholder: "Paste the outline generated by Claude here. You can edit it before continuing…",
        },
      },
      {
        label: 'Step 2 — Generate Full Content',
        instruction: 'Send this prompt to Claude to generate the complete content anchored to your approved outline.',
        template(v) {
          return `Using this outline:

${v.outline || '[outline]'}

Generate comprehensive content about ${v.topic}. Follow the outline structure exactly, with appropriate headings, subheadings, and well-developed sections.`;
        },
      },
    ],
    example: {
      label: 'AWS Serverless Architecture Whitepaper',
      inputs: {
        content_type: 'whitepaper',
        topic: 'serverless architecture patterns on AWS for enterprise applications',
      },
      stepOutputs: {
        outline: `# Serverless Architecture Patterns on AWS for Enterprise Applications

## 1. Introduction
- What is serverless computing?
- Why enterprises are adopting serverless
- Scope and target audience

## 2. Core AWS Serverless Services
- AWS Lambda: compute without servers
- Amazon API Gateway: managed API layer
- AWS Step Functions: orchestration for complex workflows
- Amazon EventBridge: event-driven integration

## 3. Common Architecture Patterns
- Event-driven processing pattern
- Microservices decomposition
- Fan-out/fan-in data pipelines
- Scheduled batch processing

## 4. Enterprise Considerations
- Security and compliance (IAM, VPC, encryption)
- Cost optimisation (right-sizing, provisioned concurrency)
- Observability (CloudWatch, X-Ray, structured logging)
- CI/CD for serverless (SAM, CDK, CodePipeline)

## 5. Migration Strategies
- Strangler fig pattern for incremental migration
- Lift-and-shift Lambda vs. re-architecture
- Decision framework: when serverless makes sense

## 6. Best Practices and Anti-Patterns
- Function design principles (single responsibility, statelessness)
- Cold start mitigation strategies
- Error handling and dead-letter queue patterns

## 7. Conclusion and Next Steps`,
      },
    },
  },

  // ── BUSINESS REPORTS ────────────────────────────────────────────────

  {
    id: 'financial-report',
    name: 'Financial Report Framework',
    category: 'Business Reports',
    icon: 'receipt_long',
    tagline: 'Six-section financial report with executive summary and recommendations',
    description: 'Generates a complete financial report framework covering Executive Summary, Financial Performance Overview, Key Findings, Detailed Analysis, Recommendations, and Data Tables. Optimised for executive audiences who need critical findings surfaced at the top without reading the full document.',
    howItHelps: 'Financial reports often bury the most important information in detailed analysis sections. This structure front-loads the Executive Summary with only the most critical 2–3 findings and top recommendations. The remaining sections provide supporting detail for those who need deeper context.',
    scenarios: [
      'Quarterly financial performance reports for executive leadership review',
      'Investment case documents for capital allocation decisions',
      'Departmental budget performance reviews for CFO briefings',
      'AWS cloud spend analysis reports showing cost centre breakdown',
      'Post-project financial reviews comparing budget vs. actual spend',
      'Vendor or subscription cost rationalisation analyses',
    ],
    tips: [
      'Generate the Executive Summary last (or ask Claude to write it after the rest) — it should summarise what\'s already been written',
      'Specify key metrics explicitly — vague requests produce generic framework structure without data analysis',
      'The "30 seconds" constraint in the executive summary is a powerful anchor — use it literally',
      'For executive audiences, recommendations should be paired with expected outcomes and implementation owner',
    ],
    fields: [
      {
        id: 'report_title',
        label: 'Report Title',
        type: 'text',
        placeholder: 'Q3 2025 Cloud Infrastructure Cost Analysis',
        required: true,
        hint: 'Name of the report',
      },
      {
        id: 'audience',
        label: 'Target Audience',
        type: 'text',
        placeholder: 'CFO and VP Engineering',
        required: false,
        hint: 'Who will read this report?',
      },
      {
        id: 'key_metrics',
        label: 'Key Metrics to Focus On',
        type: 'textarea',
        placeholder: 'Total cloud spend: $2.4M (12% over budget)\nEC2 costs: $980K (largest line item, 15% MoM increase)\nS3 storage: $340K (growing 8% monthly)\nLambda costs: $45K (stable)\nData transfer costs: $210K (unexpected spike in July)',
        required: true,
        hint: 'The financial data or metrics that drive the analysis (one per line)',
      },
    ],
    template(v) {
      const audience = v.audience || 'the executive team';
      const metrics = v.key_metrics.split('\n').filter(l => l.trim()).map(l => `- ${l.trim()}`).join('\n');
      return `You're creating a financial report for ${audience}.

The report should focus on these key metrics:
${metrics}

Generate a complete report framework following this structure:

# ${v.report_title}: Financial Analysis

## Executive Summary
*2-3 paragraphs highlighting only the most critical financial metrics and top 1-2 recommendations. The executive should understand the main message in 30 seconds of reading.*

## Overview of Financial Performance
*Brief context and period covered*

## Key Findings
*Major insights from the analysis*

## Detailed Analysis
*In-depth examination of the financial data*

## Recommendations
*Actionable next steps with expected outcomes and implementation owners*

## Appendix: Data Tables
*Supporting data in tabular format*

Format using markdown with proper headings and sections. Highlight only the most critical findings for the Executive Summary. Avoid technical jargon in the executive-facing sections.`;
    },
    example: {
      label: 'Q3 Cloud Infrastructure Cost Analysis',
      inputs: {
        report_title: 'Q3 2025 Cloud Infrastructure Cost Analysis',
        audience: 'CFO and VP Engineering',
        key_metrics: 'Total cloud spend: $2.4M (12% over budget)\nEC2 costs: $980K (largest line item, 15% MoM increase)\nS3 storage: $340K (growing 8% monthly)\nLambda costs: $45K (stable)\nData transfer costs: $210K (unexpected spike in July)',
      },
    },
  },

  {
    id: 'data-driven-analysis',
    name: 'Data-Driven Analysis Generator',
    category: 'Business Reports',
    icon: 'bar_chart',
    tagline: 'Extract insights, trends, anomalies, and connections from raw data summaries',
    description: 'Generates the Detailed Analysis section of a business report by extracting meaningful insights from provided data — including key trends, anomalies, cross-metric connections, and business context interpretation. Produces data-backed findings rather than generic analysis.',
    howItHelps: 'Raw data summaries require interpretation to become actionable insights. This template forces four specific analytical lenses: trends and patterns, anomalies and concerns, cross-metric connections, and business environment context. The result is a narrative analysis that explains the data rather than merely restating it.',
    scenarios: [
      'AWS cost anomaly analysis where spend spikes require root cause narrative',
      'Sales performance reports where multiple product lines need cross-comparison',
      'Operational metrics reports where SLA trends need business impact framing',
      'Security incident reports where log data needs executive-readable interpretation',
      'Engineering velocity reports connecting deployment frequency to business outcomes',
      'Customer success reports analysing NPS trends against product changes',
    ],
    tips: [
      'Provide a report framework so Claude knows which section it\'s filling and the overall narrative',
      'Include the business context — the same data means different things in growth vs. cost-cutting environments',
      '"Described in text" for visualisations ensures Claude describes charts meaningfully rather than trying to draw ASCII art',
      'The four analytical lenses (trends, anomalies, connections, context) ensure no insight category is missed',
    ],
    fields: [
      {
        id: 'report_framework',
        label: 'Report Framework / Context',
        type: 'textarea',
        placeholder: 'Q3 2025 Cloud Infrastructure Cost Analysis — Detailed Analysis section. Report audience: CFO and VP Engineering. Full report covers EC2, S3, Lambda, and data transfer costs with recommendations.',
        required: true,
        hint: 'What report is this analysis for and what is its overall context?',
      },
      {
        id: 'data_summary',
        label: 'Data Summary',
        type: 'textarea',
        placeholder: 'EC2: $980K total, up 15% MoM. Spike concentrated in us-east-1, r5.4xlarge fleet (40 instances, added 10 in August). S3: $340K, growing 8% monthly. 80% of cost from one bucket (analytics-data-lake). Lambda: $45K, stable. Data transfer: $210K, 3x spike in July tied to new video streaming feature launch.',
        required: true,
        hint: 'The raw data, statistics, or metrics to analyse',
      },
      {
        id: 'business_context',
        label: 'Business Context',
        type: 'textarea',
        placeholder: 'Company launched a new video streaming product in July. Engineering team grew from 45 to 62 engineers. Company is in cost-reduction mode following a funding pause.',
        required: false,
        hint: 'Business events, constraints, or environment factors that contextualise the data',
      },
    ],
    template(v) {
      const ctx = v.business_context ? `\n\nBusiness context: ${v.business_context}` : '';
      return `Based on this report framework:

${v.report_framework}

And using this data:

${v.data_summary}${ctx}

Generate the "Detailed Analysis" section of the report.

Focus on extracting meaningful insights from the data, including:
1. Identifying key trends and patterns
2. Highlighting anomalies or areas of concern
3. Making connections between different metrics
4. Contextualizing the data within the broader business environment

Use appropriate data visualizations (described in text) where they would enhance understanding. Maintain a professional, objective tone.`;
    },
    example: {
      label: 'Q3 Cloud Cost Detailed Analysis',
      inputs: {
        report_framework: 'Q3 2025 Cloud Infrastructure Cost Analysis — Detailed Analysis section. Report audience: CFO and VP Engineering. Full report covers EC2, S3, Lambda, and data transfer costs with recommendations for the next quarter.',
        data_summary: 'EC2: $980K total, up 15% MoM. Spike concentrated in us-east-1, r5.4xlarge fleet (40 instances, 10 added in August). S3: $340K, growing 8% monthly. 80% of cost from analytics-data-lake bucket. Lambda: $45K, stable. Data transfer: $210K, 3x spike in July.',
        business_context: 'Company launched a new video streaming feature in July. Engineering team grew from 45 to 62 engineers in Q3. Company is currently in cost-reduction mode following a pause in Series B funding.',
      },
    },
  },

  {
    id: 'executive-summary',
    name: 'Executive Summary Generator',
    category: 'Business Reports',
    icon: 'summarize',
    tagline: '"30-second read" summary from key findings and recommendations',
    description: 'Generates a concise executive summary from key findings and recommendations, constrained to a maximum number of paragraphs and designed for 30-second reading time. The "30 seconds" constraint prevents Claude from its tendency toward completeness and forces ruthless prioritisation.',
    howItHelps: 'Executive summaries are notoriously difficult to write because they require discarding most of the content. The "30 seconds" constraint and explicit limits (2–3 critical findings, 1–2 recommendations) give Claude clear pruning criteria. Generating it from existing findings and recommendations ensures accuracy rather than synthesis from scratch.',
    scenarios: [
      'Business case summaries for C-suite stakeholders making resource allocation decisions',
      'Project status reports where leadership needs high-signal, low-noise briefings',
      'Post-incident reports where the executive summary goes to the board',
      'Vendor evaluation reports where the decision-maker won\'t read the full analysis',
      'Regulatory submissions where executive summaries are a formal requirement',
      'Investment committee memos where time-to-decision is a competitive factor',
    ],
    tips: [
      'Generate the executive summary last — after the findings and recommendations already exist',
      'The "30 seconds" constraint is the most powerful directive — use it literally in your prompt',
      '"Avoid technical jargon" is critical for cross-functional executive audiences',
      'Setting max_paragraphs to 2–3 forces priority decisions rather than comprehensive coverage',
    ],
    fields: [
      {
        id: 'report_purpose',
        label: 'Report Purpose',
        type: 'text',
        placeholder: 'To analyse Q3 cloud infrastructure costs and recommend actions to return to budget by Q4.',
        required: true,
        hint: 'What is the overall purpose or question this report answers?',
      },
      {
        id: 'key_findings',
        label: 'Key Findings',
        type: 'textarea',
        placeholder: '1. Total cloud spend was $2.4M, 12% over budget.\n2. EC2 costs drove 85% of the overspend due to a 10-instance expansion in August.\n3. Data transfer costs tripled in July due to the video streaming launch, but have since stabilised.\n4. S3 analytics storage is growing at 8% monthly with no current retention policy.',
        required: true,
        hint: 'The most important findings from the analysis',
      },
      {
        id: 'recommendations',
        label: 'Recommendations',
        type: 'textarea',
        placeholder: '1. Rightsize the 10 new r5.4xlarge instances to r5.2xlarge (saves ~$18K/month).\n2. Implement S3 Intelligent-Tiering and a 90-day retention policy for raw analytics data.\n3. Review data transfer architecture before next video feature launch.',
        required: true,
        hint: 'The prioritised action items from the analysis',
      },
      {
        id: 'max_paragraphs',
        label: 'Max Paragraphs',
        type: 'number',
        default: '3',
        required: false,
        hint: 'Maximum paragraph count for the summary (1–20)',
      },
    ],
    template(v) {
      const maxP = parseInt(v.max_paragraphs) || 3;
      return `Based on these key findings:

${v.key_findings}

And these recommendations:

${v.recommendations}

Create an executive summary for a report with this purpose:

${v.report_purpose}

The summary must:
1. Be no more than ${maxP} paragraph${maxP !== 1 ? 's' : ''}
2. Highlight only the most critical 2-3 findings
3. Mention the top 1-2 recommendations
4. Use clear, direct language appropriate for executives
5. Avoid technical jargon and excessive detail

The executive should understand the main message in 30 seconds of reading.`;
    },
    example: {
      label: 'Q3 Cloud Cost Executive Summary',
      inputs: {
        report_purpose: 'To analyse Q3 2025 cloud infrastructure costs and recommend actions to return spend to budget by Q4.',
        key_findings: '1. Total cloud spend was $2.4M, 12% over the $2.14M budget.\n2. EC2 costs drove 85% of the overspend due to a 10-instance expansion for the new video streaming feature.\n3. Data transfer costs tripled in July at launch but have since stabilised at pre-launch levels.\n4. S3 analytics storage is growing 8% monthly with no current retention or tiering policy.',
        recommendations: '1. Rightsize the 10 new r5.4xlarge instances to r5.2xlarge — saves approximately $18K/month.\n2. Implement S3 Intelligent-Tiering with a 90-day lifecycle policy for raw analytics data.\n3. Require data transfer architecture review before each new feature launch.',
        max_paragraphs: '3',
      },
    },
  },

  // ── NARRATIVE & CASE STUDIES ────────────────────────────────────────

  {
    id: 'case-study-outline',
    name: 'Case Study Outline Generator',
    category: 'Narrative & Case Studies',
    icon: 'menu_book',
    tagline: 'Challenge-to-results narrative arc with section-level bullet scaffolding',
    description: 'Generates a detailed case study outline following the canonical challenge-to-solution-to-results narrative arc: Background, Challenges, Solution, Implementation Journey, Results and Benefits, Lessons Learned, and Looking Ahead. Each section includes 3–5 bullet points of specific items to include.',
    howItHelps: 'Case studies succeed or fail on their narrative structure. A weak structure buries the transformation story or leads with technical details before establishing business context. This outline template front-loads the challenge to create reader investment before revealing the solution, mirrors proven case study patterns from major technology companies.',
    scenarios: [
      'AWS customer success stories for marketing and sales enablement',
      'Technology vendor case studies showcasing ROI and implementation path',
      'Internal transformation stories for change management communication',
      'Academic or conference case study submissions requiring structured format',
      'Partner ecosystem stories demonstrating joint solution value',
      'Pre-sales collateral showing comparable customer journeys',
    ],
    tips: [
      'A specific challenge summary produces a more compelling narrative than a generic technology description',
      'The "Implementation Journey" section is often the most valuable for prospects — include key milestones and decisions',
      '"Lessons Learned" should include what you would do differently — authenticity increases credibility',
      'The "Looking Ahead" section creates an implied call-to-action without being promotional',
    ],
    fields: [
      {
        id: 'company_name',
        label: 'Company Name',
        type: 'text',
        placeholder: 'Acme Financial Services',
        required: true,
        hint: 'The company or organisation featured in the case study',
      },
      {
        id: 'solution_area',
        label: 'Solution Area',
        type: 'text',
        placeholder: 'real-time fraud detection on AWS',
        required: true,
        hint: 'The technology or transformation area the case study covers',
      },
      {
        id: 'challenge_summary',
        label: 'Challenge Summary',
        type: 'textarea',
        placeholder: 'Legacy batch-processing fraud detection with 4-hour detection latency, causing $2M in monthly fraud losses and regulatory compliance issues with new PSD2 requirements.',
        required: true,
        hint: 'The core business problem that initiated the project',
      },
    ],
    template(v) {
      return `Create a detailed outline for a case study about ${v.company_name}'s journey in ${v.solution_area}.

Their key challenge was: ${v.challenge_summary}

Use this narrative structure:

# How ${v.company_name} Transformed Their ${v.solution_area} with AWS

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

For each section, provide 3-5 bullet points of specific items to include, focusing on creating a coherent narrative that flows logically from challenge to solution to results.`;
    },
    example: {
      label: 'Financial Services Fraud Detection',
      inputs: {
        company_name: 'Acme Financial Services',
        solution_area: 'real-time fraud detection',
        challenge_summary: 'Legacy batch-processing fraud detection system with 4-hour detection latency, resulting in $2M in monthly fraud losses and compliance gaps with new PSD2 real-time requirements.',
      },
    },
  },

  {
    id: 'narrative-section',
    name: 'Narrative Section Developer',
    category: 'Narrative & Case Studies',
    icon: 'edit_note',
    tagline: 'Write one narrative section with tone, key points, and flow consistency',
    description: 'Writes a single named section of a narrative or case study by combining the existing outline, the specific section to write, key points to incorporate, and a tone directive. The flow continuity instruction ensures each section reads as part of a coherent whole rather than a standalone essay.',
    howItHelps: 'Generating narrative section by section — rather than all at once — produces better quality because Claude can focus its full attention on one section\'s voice, depth, and storytelling. The "flow logically from previous sections" and "consistent terminology" instructions prevent the jarring voice shifts that plague multi-section AI-generated narratives.',
    scenarios: [
      'Writing the "Implementation Journey" section of a case study after the outline is approved',
      'Developing the "Challenges" section with specific technical pain points and business impact',
      'Crafting the "Results and Benefits" section with quantified outcomes and executive quotes',
      'Writing a blog post section that must maintain a consistent technical yet accessible voice',
      'Developing white paper sections where each must stand alone but connect to the whole',
      'Creating training material sections that build on concepts introduced in earlier sections',
    ],
    tips: [
      'Include the full outline so Claude understands what came before and what comes after this section',
      'Specify tone precisely — "technical but accessible" produces different output than "conversational"',
      '"Consistent terminology, names, and references" is the instruction that prevents the narrative drift',
      'For the Results section, include specific metrics in the key points to anchor the narrative in data',
    ],
    fields: [
      {
        id: 'outline',
        label: 'Full Narrative Outline',
        type: 'textarea',
        placeholder: 'Paste the complete outline here so Claude understands the full narrative arc…',
        required: true,
        hint: 'The complete outline of the narrative (for context)',
      },
      {
        id: 'section_name',
        label: 'Section to Write',
        type: 'text',
        placeholder: 'Implementation Journey',
        required: true,
        hint: 'The specific section name to develop',
      },
      {
        id: 'key_points',
        label: 'Key Points to Incorporate',
        type: 'textarea',
        placeholder: '3-month phased migration starting with dev/test workloads\nKey decision: chose Amazon Kinesis Data Streams over Kafka for operational simplicity\nChallenge: data schema migration required 6 weeks of parallel running\nPivot: initially planned batch Lambda processing but switched to Kinesis real-time after POC',
        required: true,
        hint: 'Specific facts, decisions, or milestones that must appear in this section',
      },
      {
        id: 'target_tone',
        label: 'Target Tone',
        type: 'text',
        placeholder: 'technical but accessible — engaging for both developers and business stakeholders',
        required: false,
        hint: 'The voice and register for this section',
      },
    ],
    template(v) {
      const tone = v.target_tone || 'professional and engaging';
      return `Based on this outline:

${v.outline}

Write the "${v.section_name}" section of the narrative, incorporating these key points:

${v.key_points}

Use a ${tone} tone that engages the reader while delivering valuable information.

The narrative should flow logically from previous sections and maintain consistent terminology, names, and references throughout.`;
    },
    example: {
      label: 'Fraud Detection Implementation Journey',
      inputs: {
        outline: '# How Acme Financial Services Transformed Their Real-Time Fraud Detection\n\n## Background\nAcme Financial Services: 15-year-old regional bank, 2M customers, 500 transactions/second peak.\n\n## Challenges\nLegacy batch system: 4-hour fraud detection latency, $2M monthly losses, PSD2 compliance gap.\n\n## Solution\nAmazon Kinesis Data Streams for real-time ingestion, Lambda for ML inference, DynamoDB for feature store.\n\n## Implementation Journey\n[THIS SECTION]\n\n## Results and Benefits\n99.2% fraud detection rate, 40ms latency, $1.8M monthly fraud reduction.\n\n## Lessons Learned\nStart with a narrow use case; parallel running is essential; ops team training was underestimated.',
        section_name: 'Implementation Journey',
        key_points: '3-month phased migration beginning with dev/test environment\nKey decision: chose Amazon Kinesis over Apache Kafka for managed operations\nChallenge: data schema migration required 6 weeks of parallel running with legacy system\nUnexpected pivot: switched from batch Lambda to Kinesis real-time processing after 2-week POC showed 10x better latency',
        target_tone: 'technical but accessible — engaging for both developers and business stakeholders',
      },
    },
  },

  // ── META PATTERNS ────────────────────────────────────────────────────

  {
    id: 'decomposition',
    name: 'Decomposition Framework',
    category: 'Meta Patterns',
    icon: 'device_hub',
    tagline: 'Break complex problems into components, solve each, then integrate',
    description: 'The Decomposition Framework uses a four-step process: identify major components, drill into sub-tasks for each, solve subproblems with trade-off analysis, and integrate solutions into a coherent whole. It is the foundation for tackling problems that are too large or complex for a single-pass analysis.',
    howItHelps: 'Complex problems prompt Claude to take shortcuts — picking the most obvious answer rather than exploring the full solution space. Explicit decomposition forces enumeration of all components before solving any of them, ensuring that interdependencies are identified and no major workstream is overlooked.',
    scenarios: [
      'Multi-region disaster recovery architecture requiring analysis of network, data, compute, and DNS layers',
      'Microservices migration where database, API, deployment, and monitoring must each be planned separately',
      'Cloud transformation programmes with parallel workstreams across teams',
      'Platform engineering initiatives with infrastructure, tooling, and process components',
      'Security compliance programmes requiring decomposition by control domain',
      'Any problem where the scope is unclear and the first step is understanding the full problem space',
    ],
    tips: [
      'Start with the identification step even if you think you know all the components — Claude often surfaces overlooked ones',
      'Drill into each component separately — combining component analysis produces shallower coverage',
      'The integration step is critical: always ask "how do these pieces fit together" as a final prompt',
      'This framework works well as a multi-turn conversation where each step is a separate prompt',
    ],
    fields: [
      {
        id: 'task',
        label: 'Complex Task / Problem',
        type: 'text',
        placeholder: 'designing a multi-region disaster recovery solution for our e-commerce platform',
        required: true,
        hint: 'The complex problem to decompose',
      },
      {
        id: 'context',
        label: 'Context / Background',
        type: 'textarea',
        placeholder: 'E-commerce platform with 500K daily active users, 99.95% current SLA, primary region us-east-1, PostgreSQL database, ECS-based microservices, $50K/month budget.',
        required: false,
        hint: 'Key constraints, scale, technology choices, and business requirements',
      },
    ],
    template(v) {
      const ctx = v.context ? `\n\nContext: ${v.context}` : '';
      return `Help me break down the key components involved in ${v.task}.${ctx}

For each major component you identify:
1. List the specific sub-tasks and considerations for that component
2. Identify dependencies and interactions with other components
3. Outline the key options and trade-offs for that component
4. Recommend the approach that best fits the overall requirements

Finally, describe how all the components fit together in an integrated solution.`;
    },
    example: {
      label: 'Multi-Region Disaster Recovery',
      inputs: {
        task: 'designing a multi-region disaster recovery solution for our e-commerce platform',
        context: 'Platform has 500K daily active users, current SLA is 99.95%, primary region is us-east-1. Stack: PostgreSQL RDS, ECS Fargate microservices, S3 for assets, ElastiCache for sessions. RTO target: 30 minutes, RPO target: 5 minutes. Budget: $50K/month additional.',
      },
    },
  },

  {
    id: 'constraint-based-reasoning',
    name: 'Constraint-Based Reasoning',
    category: 'Meta Patterns',
    icon: 'lock',
    tagline: 'Enumerate hard constraints first, then reason within those boundaries',
    description: 'Constraint-Based Reasoning separates requirements (desired outcomes) from constraints (non-negotiable boundaries), then explicitly asks Claude to analyze how each constraint limits the solution space before proposing options. The MUST capitalisation reinforces that constraints are absolute, not preferences.',
    howItHelps: 'Solutions often fail in production because constraints were treated as soft preferences. By making Claude explicitly analyze each constraint\'s impact before proposing solutions, you force it to eliminate infeasible options early. This produces solutions that are immediately implementable rather than theoretically optimal.',
    scenarios: [
      'Healthcare architecture that MUST be HIPAA-compliant regardless of cost implications',
      'Financial system migrations that MUST maintain sub-200ms latency SLAs throughout',
      'Government or regulated industry solutions with mandatory compliance requirements',
      'Architecture designs with hard budget limits that cannot be exceeded',
      'Migrations with zero-downtime requirements during business hours',
      'Multi-tenant systems with strict data isolation requirements by regulation',
    ],
    tips: [
      '"MUST" in capitals is deliberate — it reinforces absolute constraint adherence vs. preferences',
      'Separate requirements from constraints in the prompt structure — constraints have higher logical priority',
      'Ask Claude to "identify viable approaches that satisfy ALL constraints" before evaluating them',
      'Include only genuinely hard constraints here — too many constraints produces an over-constrained problem',
    ],
    fields: [
      {
        id: 'requirements',
        label: 'Requirements',
        type: 'textarea',
        placeholder: 'Real-time data processing for IoT sensor streams\nML-based anomaly detection with <5 second alert latency\nDashboard for operations team with historical trend analysis\nMobile app for field technicians',
        required: true,
        hint: 'Desired outcomes and functional requirements (one per line)',
      },
      {
        id: 'constraints',
        label: 'Hard Constraints',
        type: 'textarea',
        placeholder: 'Must stay under $15,000/month total infrastructure cost\nMust maintain sub-200ms API response time at 10,000 concurrent users\nMust comply with HIPAA data handling requirements\nMust be deployable by a team with no Kubernetes experience',
        required: true,
        hint: 'Non-negotiable limits that cannot be violated (one per line)',
      },
    ],
    template(v) {
      const reqLines = v.requirements.split('\n').filter(l => l.trim()).map(l => `- ${l.trim()}`).join('\n');
      const conLines = v.constraints.split('\n').filter(l => l.trim()).map(l => `- ${l.trim()}`).join('\n');
      return `I need to design a solution with the following requirements:
${reqLines}

The solution MUST adhere to these constraints:
${conLines}

Please use constraint-based reasoning to:
1. Analyze how each constraint affects our possible solutions
2. Identify viable approaches that satisfy ALL constraints
3. Recommend the best option with justification`;
    },
    example: {
      label: 'IoT Monitoring Platform Design',
      inputs: {
        requirements: 'Real-time processing of IoT sensor data from 10,000 devices\nML-based anomaly detection with alert latency under 5 seconds\nOperations dashboard with 90-day historical trends\nMobile app for field technicians to acknowledge alerts',
        constraints: 'Must stay under $15,000/month total infrastructure cost\nMust maintain sub-200ms API response time at peak load (10,000 concurrent users)\nMust comply with HIPAA data handling requirements\nMust be operable by a 3-person team without Kubernetes expertise',
      },
    },
  },

  {
    id: 'iterative-refinement-framework',
    name: 'Iterative Refinement Framework',
    category: 'Meta Patterns',
    icon: 'autorenew',
    tagline: 'Draft → evaluate weaknesses → refine → repeat until satisfied',
    description: 'The Iterative Refinement Framework uses a staged prompting approach: draft an initial solution, then explicitly evaluate its weaknesses, then refine specific components, cycling until the solution meets quality requirements. Each stage produces a focused, expert-level improvement.',
    howItHelps: 'Single-pass solutions are rarely optimal for complex problems. The iterative approach — functionality first, reliability second, performance third, observability last — mirrors the AWS Well-Architected Framework priority ordering and produces solutions that are more robust than those generated in a single prompt.',
    scenarios: [
      'Database migration plans where reliability and rollback procedures are safety-critical',
      'Architecture designs that need multiple review passes across different quality dimensions',
      'Automation scripts where error handling and edge cases require explicit iteration',
      'Compliance documentation that must meet multiple certification criteria',
      'API designs where initial drafts reveal interface design issues under evaluation',
      'Security configurations where each review pass targets a different threat category',
    ],
    tips: [
      'Follow the Well-Architected Framework order: functionality → reliability → performance → observability',
      'Each refinement prompt should focus on one specific weakness to avoid diluting the improvement',
      '"What failure points exist in this plan?" is one of the most powerful evaluation prompts',
      'Stop iterating when improvements become marginal — usually 3–4 passes is sufficient',
    ],
    fields: [
      {
        id: 'task',
        label: 'Task to Iterate On',
        type: 'text',
        placeholder: 'zero-downtime database migration from self-managed PostgreSQL to Amazon Aurora',
        required: true,
        hint: 'The design or plan to develop through iterative refinement',
      },
      {
        id: 'initial_focus',
        label: 'Initial Focus Area',
        type: 'text',
        placeholder: 'core migration steps and sequencing',
        required: false,
        hint: 'What aspect to start with in the first draft (default: core functionality)',
      },
    ],
    template(v) {
      const focus = v.initial_focus || 'core functionality and approach';
      return `Let's develop a solution for ${v.task} using iterative refinement.

Stage 1 — Initial Draft:
Outline a basic approach focusing on ${focus}.

Stage 2 — Evaluation:
What are the potential failure points, limitations, or gaps in this initial approach?

Stage 3 — First Refinement:
How can we address the most critical weaknesses identified? Provide a refined version.

Stage 4 — Final Polish:
What monitoring, verification, and rollback steps should we add to ensure operational confidence?

Provide each stage's output in sequence, building on the previous stage.`;
    },
    example: {
      label: 'Zero-Downtime Database Migration',
      inputs: {
        task: 'zero-downtime migration from self-managed PostgreSQL on EC2 to Amazon Aurora PostgreSQL',
        initial_focus: 'core migration steps and data synchronisation approach',
      },
    },
  },

  {
    id: 'token-optimization',
    name: 'Token Optimization',
    category: 'Meta Patterns',
    icon: 'compress',
    tagline: 'Rewrite verbose prompts into direct, structured, token-efficient equivalents',
    description: 'Token Optimization rewrites verbose, polite, or narrative-style prompts into concise, structured, direct equivalents. Two key techniques: (1) strip polite filler and use imperative form (67% savings), and (2) replace narrative paragraphs with labeled categorical bullet points (22% savings).',
    howItHelps: 'Verbose prompts waste tokens without improving results — and can actually degrade them by diluting the signal-to-noise ratio. The two techniques (imperative rewriting and structured bullets) produce prompts that are shorter, clearer, and better at focusing Claude\'s attention on the essential task parameters.',
    scenarios: [
      'Optimising prompts before deployment in production applications where token costs matter',
      'Refactoring inherited prompt libraries that accumulated verbose patterns over time',
      'Batch processing scenarios where prompt length directly impacts API costs',
      'Mobile or edge applications with strict context window budget constraints',
      'High-frequency prompts where a 30% token reduction has significant monthly cost impact',
      'Teams auditing their prompt engineering practices for efficiency improvements',
    ],
    tips: [
      'Strip all polite filler ("I would like you to please...") — Claude responds to direct instructions equally well',
      'Replace narrative paragraphs with labelled categorical bullet points for context-heavy prompts',
      '"Explain your reasoning for each insight" preserves the quality signal without verbose scaffolding',
      'Aim for ≤14 tokens for simple factual questions; longer prompts are appropriate for complex tasks',
    ],
    fields: [
      {
        id: 'verbose_prompt',
        label: 'Verbose Prompt to Optimise',
        type: 'textarea',
        placeholder: 'I would like you to please, if possible, provide a detailed explanation that is thorough and comprehensive regarding the advantages and benefits of using Amazon S3 for data storage in cloud environments.',
        required: true,
        hint: 'Paste the prompt you want to make more token-efficient',
      },
    ],
    template(v) {
      return `Rewrite this prompt to be more token-efficient without losing meaning or quality:

Original prompt:
"${v.verbose_prompt}"

Apply these optimisation techniques:
1. Strip polite filler ("I would like you to please...") — use direct imperative form
2. Replace narrative paragraphs with labeled categorical bullet points
3. Remove redundant qualifiers ("detailed", "thorough", "comprehensive" for the same concept)

Provide:
- The optimised prompt
- Token count comparison (approximate)
- Which techniques were applied and why`;
    },
    example: {
      label: 'Verbose AWS Explanation Prompt',
      inputs: {
        verbose_prompt: 'I would like you to please, if possible, provide a detailed explanation that is thorough and comprehensive regarding the advantages of using Amazon S3 for data storage.',
      },
    },
  },

  {
    id: 'cot-migration',
    name: 'Chain-of-Thought Migration (3.5→3.7)',
    category: 'Meta Patterns',
    icon: 'swap_horiz',
    tagline: 'Remove explicit CoT scaffolding — let extended thinking handle reasoning internally',
    description: 'Migrates Claude 3.5 prompts (with explicit chain-of-thought scaffolding like "Let\'s solve this step by step: 1. Analyze... 2. Break down...") to Claude 3.7 format where extended thinking handles reasoning internally. The core insight: explicit CoT instructions in 3.7 constrain rather than enhance reasoning.',
    howItHelps: 'Claude 3.7\'s extended thinking mode is a dedicated reasoning phase that happens before the visible response. Adding "Let\'s think step by step" or numbered reasoning steps actually constrains the thinking budget by forcing the reasoning into the output rather than the scratchpad. Removing CoT scaffolding and trusting extended thinking produces better results.',
    scenarios: [
      'Existing prompt libraries built for Claude 3.5 that need upgrading to 3.7',
      'Templates with "Think step by step:", "First analyze:", "Let\'s reason through:" preambles',
      'Complex analysis prompts where explicit CoT was used as a reasoning quality hack',
      'Customer feedback and data analysis prompts with prescriptive reasoning directives',
      'Any prompt where Claude 3.5 needed explicit structure but Claude 3.7 handles it natively',
      'Prompt engineering audits to identify and remove unnecessary CoT overhead',
    ],
    tips: [
      'The core rule: if you see "step by step", "let\'s think", "first analyze", "break down", consider removing it',
      'Preserve essential context and domain-specific instructions — only remove reasoning scaffolding',
      'Set appropriate thinking budget_tokens: 2000–4000 for moderate analysis, 8000+ for complex reasoning',
      '"Simplified prompts produce better results" — this is empirically documented in Claude 3.7 testing',
    ],
    fields: [
      {
        id: 'old_prompt',
        label: 'Claude 3.5 Prompt (with explicit CoT)',
        type: 'textarea',
        placeholder: "Let's solve this step by step:\n1. First, carefully analyze what's being asked\n2. Break down the problem into parts\n3. Solve each part methodically\n4. Combine the results for a final answer\n\nAnalyze this customer feedback and suggest product improvements: [feedback text here]",
        required: true,
        hint: 'The original prompt with explicit chain-of-thought scaffolding',
      },
      {
        id: 'actual_task',
        label: 'Core Task Description (optional)',
        type: 'textarea',
        placeholder: 'Analyze customer feedback and suggest prioritised product improvements',
        required: false,
        hint: 'If the core task is buried in the CoT scaffolding, describe it here',
      },
    ],
    template(v) {
      const task = v.actual_task ? `\n\nCore task to preserve: ${v.actual_task}` : '';
      return `Migrate this Claude 3.5 prompt to Claude 3.7 by removing explicit chain-of-thought scaffolding:

Original prompt:
"""
${v.old_prompt}
"""${task}

Apply the Claude 3.7 migration checklist:
1. Remove explicit reasoning instructions ("step by step", "first analyze", numbered reasoning steps)
2. Preserve essential context, domain specifications, and quality requirements
3. Maintain professional terminology and any critical structural requirements
4. Keep the prompt concise — trust extended thinking to handle the reasoning

Provide:
- The migrated Claude 3.7 prompt
- What was removed and why
- Recommended thinking budget_tokens setting for the API call`;
    },
    example: {
      label: 'Customer Feedback Analysis Migration',
      inputs: {
        old_prompt: "Let's solve this step by step:\n1. First, carefully analyze what's being asked\n2. Break down the problem into its component parts\n3. Solve each part methodically\n4. Combine the results for a comprehensive final answer\n\nAnalyze this customer feedback about our product and suggest improvements:\n[feedback text]",
        actual_task: 'Analyze customer feedback and suggest prioritised product improvements with rationale',
      },
    },
  },

];