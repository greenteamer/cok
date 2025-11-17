# Project Roadmap

> Development phases and timeline for Core of Keen

**Last Updated:** 2025-11-17
**Current Phase:** Phase 1 - Foundation

## Timeline Overview

```
Phase 1: Foundation           [█████████░░░░░░░] 4 weeks
Phase 2: Web Application      [░░░░░░░░░░░░░░░░] 6 weeks
Phase 3: Enhanced Features    [░░░░░░░░░░░░░░░░] 4 weeks
Phase 4: Mobile Support       [░░░░░░░░░░░░░░░░] 6 weeks
```

**Total Estimated Time:** ~5 months

## Phase 1: Foundation (Weeks 1-4)

**Status:** 🚀 In Progress
**Goal:** Core infrastructure and GraphQL API

### Milestones

#### Week 1: Documentation & Package Setup ✅
- [x] Create comprehensive documentation structure
- [x] Architecture Decision Records (ADRs)
- [x] Setup development guides
- [ ] Create shared packages structure
  - [ ] `packages/graphql-schema`
  - [ ] `packages/auth`
  - [ ] `packages/core` (enhance existing)

#### Week 2: GraphQL API Foundation
- [ ] Setup `apps/api` application
- [ ] Configure GraphQL Yoga server
- [ ] Implement SQLite database connection
- [ ] Create initial migrations (users, posts)
- [ ] Setup GraphQL schema (SDL)
- [ ] Configure type generation (graphql-codegen)

**Deliverables:**
- Working GraphQL API server
- Basic CRUD for users and posts
- Database with migrations

#### Week 3: Authentication & Authorization
- [ ] Implement JWT authentication
- [ ] Password hashing (bcrypt)
- [ ] Auth resolvers (login, register, logout)
- [ ] Auth middleware for GraphQL context
- [ ] Protected mutations (require auth)
- [ ] Role-based access control (admin/user)

**Deliverables:**
- Complete auth system
- Protected GraphQL mutations
- Session management

#### Week 4: Core Business Logic
- [ ] Implement all post resolvers
  - [ ] Query: posts, post, searchPosts
  - [ ] Mutation: createPost, updatePost, deletePost, publishPost
- [ ] Implement user resolvers
- [ ] Add resume table and basic resolvers
- [ ] Write integration tests
- [ ] API documentation

**Deliverables:**
- Complete GraphQL API
- All core features implemented
- API ready for client integration

**Phase 1 Exit Criteria:**
- ✅ GraphQL API responds to queries/mutations
- ✅ Authentication works end-to-end
- ✅ Database migrations run successfully
- ✅ All tests pass
- ✅ API documentation complete

---

## Phase 2: Web Application (Weeks 5-10)

**Status:** 📋 Planned
**Goal:** SSR web server with public client and admin panel

### Milestones

#### Week 5: Project Setup
- [ ] Create `apps/web` application
- [ ] Setup Express server
- [ ] Configure React SSR
- [ ] Setup rescript-relay
  - [ ] Relay environment
  - [ ] Relay compiler configuration
- [ ] Configure routing (React Router or similar)

#### Week 6: Shared UI Package
- [ ] Create `packages/ui` package
- [ ] Implement base components
  - [ ] Button, Input, Card, Layout
- [ ] Setup theme system
- [ ] Create GraphQL fragments for components
- [ ] Storybook setup (optional)

#### Week 7-8: Public Client
- [ ] Home page (SSR)
- [ ] Posts list page (SSR, paginated)
- [ ] Single post page (SSR)
- [ ] Resume page (SSR)
- [ ] Login/Register pages
- [ ] Client-side navigation
- [ ] SEO optimization (meta tags, sitemap)

**Deliverables:**
- Public-facing website
- Server-side rendered pages
- User authentication UI

#### Week 9-10: Admin Panel
- [ ] Admin dashboard (inside `/admin` routes)
- [ ] Posts management
  - [ ] Create/edit post form
  - [ ] Draft/publish workflow
  - [ ] Delete posts
- [ ] Users management (admin only)
- [ ] Resume management
- [ ] Admin authentication/authorization

**Deliverables:**
- Complete admin panel
- CRUD operations for all entities
- Admin-specific UI

**Phase 2 Exit Criteria:**
- ✅ Public website is live and usable
- ✅ Admin panel fully functional
- ✅ SSR working correctly
- ✅ Authentication flow works
- ✅ All features accessible via UI

---

## Phase 3: Enhanced Features (Weeks 11-14)

**Status:** 📋 Planned
**Goal:** Production-ready features

### Milestones

#### Week 11: Resume Features
- [ ] Resume PDF generation
  - [ ] Server-side PDF generation (puppeteer or library)
  - [ ] Download endpoint
- [ ] Resume upload (PDF)
- [ ] Resume editor UI
  - [ ] Form for structured resume data
  - [ ] Preview component

#### Week 12: Search & Filtering
- [ ] Implement search functionality
  - [ ] Backend: Full-text search (FTS5 or simple LIKE)
  - [ ] Frontend: Search UI
- [ ] Post filtering
  - [ ] By status (draft/published)
  - [ ] By date
  - [ ] By author (admin)

#### Week 13: Polish & UX
- [ ] Loading states
- [ ] Error boundaries
- [ ] Optimistic updates (Relay)
- [ ] Toast notifications
- [ ] Form validation
- [ ] Responsive design improvements

#### Week 14: Performance & SEO
- [ ] Code splitting
- [ ] Image optimization
- [ ] Caching strategy
- [ ] SEO optimization
  - [ ] Open Graph tags
  - [ ] Twitter cards
  - [ ] Sitemap generation
- [ ] Lighthouse audit & fixes

**Deliverables:**
- Resume PDF generation
- Search functionality
- Polished UI/UX
- Performance optimized

**Phase 3 Exit Criteria:**
- ✅ All features work smoothly
- ✅ Performance is excellent (Lighthouse > 90)
- ✅ SEO is optimized
- ✅ Ready for production deployment

---

## Phase 4: Mobile Support (Weeks 15-20)

**Status:** 📋 Planned
**Goal:** React Native mobile app

### Milestones

#### Week 15: Mobile Project Setup
- [ ] Create `apps/mobile` application
- [ ] Setup React Native
  - [ ] Expo or vanilla RN
- [ ] Configure Relay for mobile
- [ ] Setup navigation (React Navigation)
- [ ] Configure build tools

#### Week 16-17: Core Screens
- [ ] Posts list screen
- [ ] Single post screen
- [ ] Resume screen
- [ ] Login/Register screens
- [ ] Profile screen

#### Week 18: Shared Component Migration
- [ ] Migrate `packages/ui` components to support React Native
- [ ] Create platform-specific variations where needed
- [ ] Test components on both web and mobile

#### Week 19: Mobile-Specific Features
- [ ] Offline support (Relay store persistence)
- [ ] Push notifications (future)
- [ ] Deep linking
- [ ] App icons and splash screens

#### Week 20: Testing & Deployment
- [ ] Test on iOS and Android
- [ ] Fix platform-specific bugs
- [ ] App store setup
  - [ ] iOS: App Store Connect
  - [ ] Android: Google Play Console
- [ ] Beta testing (TestFlight, Play Store Beta)

**Deliverables:**
- React Native mobile app
- iOS and Android builds
- Shared codebase with web

**Phase 4 Exit Criteria:**
- ✅ Mobile app fully functional
- ✅ All features parity with web
- ✅ Smooth performance on devices
- ✅ Ready for app store submission

---

## Future Phases (Post-Launch)

### Phase 5: Scale & Optimize
- [ ] Migrate to PostgreSQL (if needed)
- [ ] Implement caching (Redis)
- [ ] CDN for static assets
- [ ] Rate limiting
- [ ] Advanced monitoring & logging

### Phase 6: Advanced Features
- [ ] Real-time updates (GraphQL subscriptions)
- [ ] Comments on posts
- [ ] Post categories/tags
- [ ] Rich text editor
- [ ] Image uploads and galleries

### Phase 7: Analytics & Insights
- [ ] Analytics dashboard (admin)
- [ ] Post views tracking
- [ ] User engagement metrics
- [ ] A/B testing infrastructure

## Key Metrics & Success Criteria

### Performance Targets

| Metric | Target | Current | Phase |
|--------|--------|---------|-------|
| **API Response Time** | < 100ms | - | Phase 1 |
| **SSR Time-to-First-Byte** | < 200ms | - | Phase 2 |
| **Lighthouse Score** | > 90 | - | Phase 3 |
| **Mobile App Bundle Size** | < 10MB | - | Phase 4 |

### Feature Completeness

| Feature | Phase 1 | Phase 2 | Phase 3 | Phase 4 |
|---------|---------|---------|---------|---------|
| **GraphQL API** | ✅ | ✅ | ✅ | ✅ |
| **Authentication** | ✅ | ✅ | ✅ | ✅ |
| **Public Website** | - | ✅ | ✅ | ✅ |
| **Admin Panel** | - | ✅ | ✅ | ✅ |
| **Resume PDF** | - | - | ✅ | ✅ |
| **Search** | - | - | ✅ | ✅ |
| **Mobile App** | - | - | - | ✅ |

## Risk Assessment

### High Priority Risks

| Risk | Impact | Mitigation | Owner |
|------|--------|------------|-------|
| **SQLite limitations** | Medium | Plan PostgreSQL migration path early | Backend |
| **SSR complexity** | High | Use established patterns, test thoroughly | Frontend |
| **Relay learning curve** | Medium | Allocate time for learning, follow docs | Frontend |
| **Mobile platform differences** | Medium | Test on both platforms frequently | Mobile |

### Dependencies

| Dependency | Version | Risk | Mitigation |
|------------|---------|------|------------|
| ReScript | 12.0.0-rc.4 | Medium (RC version) | Monitor for stable release |
| rescript-relay | Latest | Low | Mature library |
| GraphQL Yoga | Latest | Low | Well maintained |
| React Native | Latest | Medium | Platform-specific bugs | Test early |

## Decision Points

### Week 4 Decision: Proceed to Phase 2?
- ✅ API complete and tested?
- ✅ Performance acceptable?
- ✅ Documentation complete?

### Week 10 Decision: Proceed to Phase 3?
- ✅ Web app fully functional?
- ✅ Admin panel usable?
- ✅ No critical bugs?

### Week 14 Decision: Proceed to Phase 4?
- ✅ Ready for production deployment?
- ✅ All features polished?
- ✅ Performance targets met?

### Week 20 Decision: Launch Mobile App?
- ✅ Tested on both platforms?
- ✅ No critical bugs?
- ✅ App store guidelines met?

## Communication & Reporting

### Weekly Updates

**Format:**
- Completed tasks
- In-progress tasks
- Blockers
- Next week's plan
- Risks identified

### Phase Retrospectives

After each phase:
- What went well?
- What could be improved?
- Lessons learned
- Adjustments for next phase

## Related Documentation

- [Architecture Guide](./ARCHITECTURE.md) - System design
- [Development Guide](./DEVELOPMENT.md) - Development setup
- [Deployment Guide](./DEPLOYMENT.md) - Deployment strategy

---

**Current Status:** Phase 1, Week 1 - Documentation ✅
**Next Milestone:** Week 2 - GraphQL API Foundation
**Target Completion:** ~5 months from start
