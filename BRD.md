# Business Requirements Document

## Expense Splitter App ("SplitEase")

**Version:** 1.0
**Date:** May 20, 2026
**Document Owner:** Product Team
**Status:** Draft

---

## 1. Executive Summary

Splitting shared expenses among groups — flatmates, travel groups, friends, families — remains a recurring source of friction. People resort to spreadsheets, paper notes, or memory, which leads to forgotten debts, miscalculations, and awkward conversations. Existing solutions like Splitwise dominate the space but are perceived as feature-bloated, ad-heavy in the free tier, and slow to add expenses.

**SplitEase** is a lightweight, fast, web-based expense-splitting application that lets small groups track shared expenses and settle up with the **fewest possible transactions**. The product targets the unmet need for a clean, no-friction expense tracker that does the math right the first time.

This document defines the business case, scope, stakeholders, success metrics, and high-level requirements that will drive product development.

---

## 2. Business Objectives

| #    | Objective                                                                        | Why it matters                                              |
| ---- | -------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| BO-1 | Eliminate manual math in group expense settlements                               | Reduces friction and disputes among group members           |
| BO-2 | Help users settle debts in the fewest possible transactions                      | Saves time and bank fees; a tangible "wow" feature          |
| BO-3 | Deliver a faster, cleaner experience than incumbents                             | Differentiation in a market dominated by feature-heavy apps |
| BO-4 | Establish a foundation for future paid features (multi-currency, OCR, reminders) | Long-term monetization path                                 |
| BO-5 | Build a maintainable, well-documented codebase                                   | Enables a small team to iterate quickly post-launch         |

---

## 3. Business Case

### 3.1 Problem Statement

Groups of people who share expenses struggle to:

- Remember who paid for what
- Calculate fair splits when amounts are uneven or members join/leave mid-trip
- Settle up without multiple back-and-forth transactions
- Trust that the math is right

### 3.2 Opportunity

- Splitwise has 50M+ users globally — proven market demand
- Users frequently complain about its ads, slow UI, and feature creep
- An MVP focused on **speed and clarity** can win a niche of users who want "just the basics, done well"
- Mobile-responsive web means lower CAC than native apps for an MVP

### 3.3 Expected Benefits

**For users:**

- Faster expense entry (target: under 10 seconds for a simple split)
- Fewer settlement transactions, saving time and fees
- Clear visibility into "who owes whom" at a glance

**For the business:**

- Validates demand for a lightweight alternative
- Builds a user base that can be upsold on premium features in v2+
- Generates real production data to test the team's AI-assisted development workflow

---

## 4. Project Scope

### 4.1 In Scope (v1)

- User registration and authentication
- Group creation and member management
- Expense recording with four split types: equal, exact, percentage, shares
- Automatic balance calculation per user per group
- Debt simplification (fewest transactions to settle)
- Settlement recording and history
- Personal dashboard with cross-group balance view
- Mobile-responsive web interface
- Single-currency support

### 4.2 Out of Scope (v1)

- Multi-currency / foreign exchange
- Real payment processing (UPI, Stripe, PayPal)
- Receipt OCR / image upload
- Push notifications, SMS, or email reminders beyond verification
- Recurring expenses
- Native iOS / Android applications
- Group chat or expense comments
- Integration with bank accounts or accounting software

### 4.3 Future Scope (v2+)

Multi-currency with live FX rates, receipt OCR, debt reminders, CSV/PDF export, social login, native mobile apps, payment integrations, premium tier.

---

## 5. Stakeholders

| Stakeholder             | Role                                   | Interest                             |
| ----------------------- | -------------------------------------- | ------------------------------------ |
| **Product Owner**       | Defines vision, prioritizes backlog    | Product-market fit, user growth      |
| **End Users**           | Group members tracking shared expenses | Speed, accuracy, ease of use         |
| **Development Team**    | Builds and maintains the application   | Clear requirements, manageable scope |
| **QA Team**             | Validates functionality and edge cases | Testable acceptance criteria         |
| **UX Designer**         | Designs interface and user flows       | User research, design consistency    |
| **Business Sponsor**    | Funds the project                      | ROI, time-to-market                  |
| **Operations / DevOps** | Deploys and monitors the system        | Reliability, observability           |

---

## 6. High-Level Business Requirements

### 6.1 User Management

- **BR-1**: Users must be able to create an account and access the system securely.
- **BR-2**: Users must be able to update their profile and credentials.

### 6.2 Group Management

- **BR-3**: Users must be able to create groups representing real-world shared-expense contexts (trips, households, events).
- **BR-4**: Users must be able to invite others to a group by email.
- **BR-5**: Group composition must be modifiable, but only safely (no removing members with outstanding balances).

### 6.3 Expense Tracking

- **BR-6**: Users must be able to record expenses quickly, specifying who paid and how the cost is split.
- **BR-7**: The system must support multiple splitting strategies to reflect real-world fairness rules.
- **BR-8**: Users must be able to edit and delete expenses they created, with automatic recalculation of balances.

### 6.4 Balance and Settlement

- **BR-9**: The system must accurately compute each user's net balance within every group at all times.
- **BR-10**: The system must suggest a settlement plan that resolves all debts in the fewest possible transactions.
- **BR-11**: Users must be able to record settlements and view a complete settlement history.

### 6.5 Dashboard and Reporting

- **BR-12**: Users must see a unified view of their financial position across all groups they belong to.
- **BR-13**: Users must see recent activity in the groups they participate in.

### 6.6 Trust and Reliability

- **BR-14**: The system must never lose, double-count, or corrupt financial data.
- **BR-15**: Users must only be able to view data for groups they belong to.

---

## 7. Success Metrics / KPIs

### 7.1 Product Metrics

| Metric                                    | Target (3 months post-launch) |
| ----------------------------------------- | ----------------------------- |
| Time to add a simple expense              | < 10 seconds (median)         |
| Weekly active users                       | 1,000+                        |
| Groups created per user                   | 1.5+ (avg)                    |
| Expenses logged per active group per week | 3+                            |
| Day-30 retention                          | > 30%                         |

### 7.2 Technical Metrics

| Metric                              | Target                |
| ----------------------------------- | --------------------- |
| API response time (P95)             | < 300 ms              |
| System uptime                       | > 99%                 |
| Critical bugs in production         | 0 financial-data bugs |
| Unit test coverage (business logic) | > 70%                 |

### 7.3 Qualitative Metrics

- Positive user feedback on speed and simplicity
- Net Promoter Score (NPS) > 30 within first 6 months
- Lower bounce rate on expense-entry screen than industry benchmark

---

## 8. Assumptions

- Users have stable internet access and a modern browser.
- Users trust their group members to record expenses honestly (no fraud-detection logic in v1).
- A single-currency MVP is sufficient for initial validation.
- Email is a reliable channel for account verification and invites.
- The development team has the capacity to deliver an MVP within the agreed timeline.
- AI-assisted development workflow can accelerate delivery without compromising quality.

---

## 9. Constraints

| Type            | Constraint                                                                                                  |
| --------------- | ----------------------------------------------------------------------------------------------------------- |
| **Budget**      | MVP must be deliverable with a small team (2–3 engineers + 1 designer)                                      |
| **Timeline**    | MVP launch target: 8–10 weeks from kickoff                                                                  |
| **Technology**  | Web-only for v1; mobile-responsive but no native apps                                                       |
| **Currency**    | Single-currency only in v1                                                                                  |
| **Compliance**  | Must follow standard data-protection practices (encryption at rest and in transit, secure password storage) |
| **Scalability** | Initial design must comfortably support up to 10,000 users; not optimized for millions in v1                |

---

## 10. Risks

| #   | Risk                                                          | Likelihood | Impact    | Mitigation                                                                           |
| --- | ------------------------------------------------------------- | ---------- | --------- | ------------------------------------------------------------------------------------ |
| R-1 | Users abandon the product due to lack of mobile app           | Medium     | High      | Prioritize mobile-responsive web; plan native apps for v2                            |
| R-2 | Floating-point math causes balance inaccuracies               | Medium     | High      | Store amounts as integers (smallest currency unit)                                   |
| R-3 | Debt-simplification algorithm produces unintuitive results    | Low        | Medium    | Show both raw and simplified views; clear UX explanation                             |
| R-4 | Slow adoption due to incumbents' network effects              | High       | Medium    | Focus on niche (small groups wanting simplicity); word-of-mouth via invite flow      |
| R-5 | Scope creep delays MVP launch                                 | Medium     | High      | Strict out-of-scope list; defer all non-essential features                           |
| R-6 | Security breach exposing user data                            | Low        | Very High | Industry-standard auth, encryption, regular audits                                   |
| R-7 | AI-assisted workflow generates subtle bugs in financial logic | Medium     | High      | Comprehensive unit tests for splits and settlements; manual review of critical paths |

---

## 11. Cost-Benefit Analysis (High-Level)

### 11.1 Estimated Costs

- Development team (8–10 weeks, 2–3 engineers + 1 designer)
- Cloud hosting (initial: ~$50–150/month)
- Domain, email service, monitoring tools
- Ongoing maintenance post-launch

### 11.2 Expected Benefits

- Validated product hypothesis in a proven market
- User base for v2 monetization
- Reusable codebase and design system for future products
- Real-world test bed for the AI-assisted development workflow

### 11.3 Break-Even Outlook

The MVP is primarily a validation and learning investment. Revenue is deferred to v2 (premium features, multi-currency, OCR). Break-even depends on conversion rates post-monetization, to be modeled separately.

---

## 12. High-Level Timeline

| Phase                     | Duration  | Deliverables                                            |
| ------------------------- | --------- | ------------------------------------------------------- |
| **Discovery & Design**    | 1–2 weeks | Final SRS, wireframes, design system                    |
| **Sprint 1: Foundation**  | 2 weeks   | Auth, user model, group CRUD                            |
| **Sprint 2: Expenses**    | 2 weeks   | Expense recording, all split types, balance calculation |
| **Sprint 3: Settlement**  | 2 weeks   | Debt simplification, settlement recording, dashboard    |
| **Sprint 4: Polish & QA** | 1–2 weeks | Bug fixes, UX polish, performance tuning                |
| **Launch**                | 1 week    | Beta release, monitoring, feedback collection           |

**Total: ~8–10 weeks**

---

## 13. Acceptance Criteria (Business-Level)

The project will be considered successful if, at launch:

- ✅ Users can complete an end-to-end flow (signup → create group → add expense → settle up) without errors.
- ✅ The debt-simplification feature demonstrably reduces transaction count vs naive pairwise settlement.
- ✅ All FR-level acceptance criteria from the SRS are met.
- ✅ Zero critical financial-data bugs in production during the first 30 days.
- ✅ At least 100 beta users complete the full settlement loop in the first month.

---

## 14. Approvals

| Role             | Name               | Signature  | Date       |
| ---------------- | ------------------ | ---------- | ---------- |
| Product Owner    | ********\_******** | ****\_**** | **\_\_\_** |
| Engineering Lead | ********\_******** | ****\_**** | **\_\_\_** |
| Design Lead      | ********\_******** | ****\_**** | **\_\_\_** |
| Business Sponsor | ********\_******** | ****\_**** | **\_\_\_** |

---

## 15. References

- SRS_ExpenseSplitter.md (companion technical specification)
- BABOK Guide v3 (Business Analysis Body of Knowledge)
- Competitive analysis: Splitwise, Settle Up, Tricount

---

_End of document_
