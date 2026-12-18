/**
 * Public GitHub repositories highlighted by the portfolio.
 *
 * The data mirrors a real remote payload: page components load it through the
 * portfolio service, while translated copy keeps the same project list reusable
 * across every supported locale.
 *
 * @module mock/githubProjects
 */

/**
 * Inspectable GitHub portfolio projects.
 *
 * @type {Array<{
 *   id: string,
 *   name: string,
 *   category: "backend" | "frontend",
 *   year: string,
 *   summaryKey: string,
 *   highlightsKeys: string[],
 *   tech: string,
 *   links: Array<
 *     {type: "repository" | "live" | "documentation" | "coverage" | "adoption", href: string} |
 *     {type: "package", registry: "npm" | "maven-central", href: string}
 *   >
 * }>}
 */
export const githubProjects = [
    {
        id: "enterprise-architecture-rules",
        name: "Enterprise Architecture Rules",
        category: "backend",
        year: "2026",
        summaryKey: "github_projects_page.projects.enterprise_architecture_rules.summary",
        highlightsKeys: [
            "github_projects_page.projects.enterprise_architecture_rules.highlights.boundaries",
            "github_projects_page.projects.enterprise_architecture_rules.highlights.adoption",
            "github_projects_page.projects.enterprise_architecture_rules.highlights.delivery"
        ],
        tech: "Java 21, ArchUnit, JUnit, Maven, Maven Central, JaCoCo, Javadoc, Python, GPG, CodeQL, GitHub Actions, GitHub Pages",
        links: [
            {
                type: "repository",
                href: "https://github.com/DanieleMasone/enterprise-architecture-rules"
            },
            {
                type: "live",
                href: "https://danielemasone.github.io/enterprise-architecture-rules/"
            },
            {
                type: "package",
                registry: "maven-central",
                href: "https://central.sonatype.com/artifact/io.github.danielemasone/enterprise-architecture-rules"
            },
            {
                type: "documentation",
                href: "https://danielemasone.github.io/enterprise-architecture-rules/javadoc/"
            },
            {
                type: "coverage",
                href: "https://danielemasone.github.io/enterprise-architecture-rules/coverage/"
            },
            {
                type: "adoption",
                href: "https://github.com/DanieleMasone/enterprise-architecture-rules/blob/main/docs/consumer-examples.md#published-100-integrations"
            }
        ]
    },
    {
        id: "spring-modulith-order-platform",
        name: "Spring Modulith Order Platform",
        category: "backend",
        year: "2026",
        summaryKey: "github_projects_page.projects.spring_modulith_order_platform.summary",
        highlightsKeys: [
            "github_projects_page.projects.spring_modulith_order_platform.highlights.architecture",
            "github_projects_page.projects.spring_modulith_order_platform.highlights.contract",
            "github_projects_page.projects.spring_modulith_order_platform.highlights.quality"
        ],
        tech: "Java 21, Spring Boot 4, Spring Modulith 2, Spring Web MVC, Spring Data JPA, PostgreSQL, Flyway, OpenAPI Generator, RFC 7807 Problem Details, Testcontainers, JUnit, Enterprise Architecture Rules, JaCoCo, Javadoc, Maven, Docker Compose, GitHub Actions, GitHub Pages",
        links: [
            {
                type: "repository",
                href: "https://github.com/DanieleMasone/spring-modulith-order-platform"
            },
            {
                type: "live",
                href: "https://danielemasone.github.io/spring-modulith-order-platform/"
            },
            {
                type: "documentation",
                href: "https://danielemasone.github.io/spring-modulith-order-platform/javadoc/"
            },
            {
                type: "coverage",
                href: "https://danielemasone.github.io/spring-modulith-order-platform/jacoco/"
            }
        ]
    },
    {
        id: "modular-monolith-ecommerce",
        name: "Modular Monolith E-commerce",
        category: "backend",
        year: "2026",
        summaryKey: "github_projects_page.projects.modular_monolith_ecommerce.summary",
        highlightsKeys: [
            "github_projects_page.projects.modular_monolith_ecommerce.highlights.architecture",
            "github_projects_page.projects.modular_monolith_ecommerce.highlights.integration",
            "github_projects_page.projects.modular_monolith_ecommerce.highlights.quality"
        ],
        tech: "Java 21, Spring Boot 4, Spring Web MVC, Spring Data JPA, PostgreSQL, Redis, Flyway, Maven multi-module, Testcontainers, ArchUnit, Enterprise Architecture Rules, MapStruct, springdoc-openapi, JaCoCo, Javadoc, Docker Compose, GitHub Actions, GitHub Pages",
        links: [
            {
                type: "repository",
                href: "https://github.com/DanieleMasone/modular-monolith-ecommerce"
            },
            {
                type: "live",
                href: "https://danielemasone.github.io/modular-monolith-ecommerce/"
            },
            {
                type: "documentation",
                href: "https://danielemasone.github.io/modular-monolith-ecommerce/docs/"
            },
            {
                type: "coverage",
                href: "https://danielemasone.github.io/modular-monolith-ecommerce/coverage/"
            }
        ]
    },
    {
        id: "identity-service",
        name: "Identity Service API",
        category: "backend",
        year: "2026",
        summaryKey: "github_projects_page.projects.identity_service.summary",
        highlightsKeys: [
            "github_projects_page.projects.identity_service.highlights.contract",
            "github_projects_page.projects.identity_service.highlights.architecture",
            "github_projects_page.projects.identity_service.highlights.quality"
        ],
        tech: "Java 21, Spring Boot 4, Spring Web MVC, Spring Data JPA, PostgreSQL, Flyway, OpenAPI Generator, MapStruct, BCrypt, RFC 7807 Problem Details, Testcontainers, Enterprise Architecture Rules, JaCoCo, Maven, Docker Compose, GitHub Actions, GitHub Pages",
        links: [
            {
                type: "repository",
                href: "https://github.com/DanieleMasone/identity-service"
            },
            {
                type: "live",
                href: "https://danielemasone.github.io/identity-service/"
            },
            {
                type: "documentation",
                href: "https://danielemasone.github.io/identity-service/openapi/"
            },
            {
                type: "coverage",
                href: "https://danielemasone.github.io/identity-service/coverage/"
            }
        ]
    },
    {
        id: "order-events-service",
        name: "Order Events Service",
        category: "backend",
        year: "2026",
        summaryKey: "github_projects_page.projects.order_events_service.summary",
        highlightsKeys: [
            "github_projects_page.projects.order_events_service.highlights.event_flow",
            "github_projects_page.projects.order_events_service.highlights.idempotency",
            "github_projects_page.projects.order_events_service.highlights.quality"
        ],
        tech: "Java 21, Spring Boot 4, Spring Web MVC, Spring Data JPA, PostgreSQL, Flyway, Spring Kafka, Maven, Testcontainers, Enterprise Architecture Rules, JaCoCo, OpenAPI, RFC 9457 Problem Details, Docker Compose, GitHub Actions, GitHub Pages",
        links: [
            {
                type: "repository",
                href: "https://github.com/DanieleMasone/order-events-service"
            },
            {
                type: "live",
                href: "https://danielemasone.github.io/order-events-service/"
            },
            {
                type: "documentation",
                href: "https://danielemasone.github.io/order-events-service/openapi/"
            },
            {
                type: "coverage",
                href: "https://danielemasone.github.io/order-events-service/jacoco/"
            }
        ]
    },
    {
        id: "react-bff-gateway",
        name: "React BFF Gateway",
        category: "backend",
        year: "2026",
        summaryKey: "github_projects_page.projects.react_bff_gateway.summary",
        highlightsKeys: [
            "github_projects_page.projects.react_bff_gateway.highlights.bff_boundary",
            "github_projects_page.projects.react_bff_gateway.highlights.security_resilience",
            "github_projects_page.projects.react_bff_gateway.highlights.quality"
        ],
        tech: "Java 21, Spring Boot 4, Spring WebFlux, WebClient, Spring Security, Resilience4j, Actuator, OpenAPI, JUnit, WebTestClient, Reactor Test, MockWebServer, WireMock, ArchUnit, Enterprise Architecture Rules, JaCoCo, Javadoc, Docker Compose, GitHub Actions, GitHub Pages",
        links: [
            {
                type: "repository",
                href: "https://github.com/DanieleMasone/react-bff-gateway"
            },
            {
                type: "live",
                href: "https://danielemasone.github.io/react-bff-gateway/"
            },
            {
                type: "documentation",
                href: "https://danielemasone.github.io/react-bff-gateway/swagger-ui/"
            },
            {
                type: "coverage",
                href: "https://danielemasone.github.io/react-bff-gateway/coverage/"
            }
        ]
    },
    {
        id: "frontend-performance-lab",
        name: "Frontend Performance Engineering Lab",
        category: "frontend",
        year: "2026",
        summaryKey: "github_projects_page.projects.frontend_performance_lab.summary",
        highlightsKeys: [
            "github_projects_page.projects.frontend_performance_lab.highlights.comparison",
            "github_projects_page.projects.frontend_performance_lab.highlights.optimization",
            "github_projects_page.projects.frontend_performance_lab.highlights.quality"
        ],
        tech: "React 19, TypeScript 6, Vite 8, React Profiler, Browser Performance API, virtualization, Vitest, Testing Library, Playwright, axe, TypeDoc, GitHub Actions, GitHub Pages",
        links: [
            {
                type: "repository",
                href: "https://github.com/DanieleMasone/frontend-performance-lab"
            },
            {
                type: "live",
                href: "https://danielemasone.github.io/frontend-performance-lab/"
            },
            {
                type: "documentation",
                href: "https://danielemasone.github.io/frontend-performance-lab/typedoc/"
            },
            {
                type: "coverage",
                href: "https://danielemasone.github.io/frontend-performance-lab/coverage/"
            }
        ]
    },
    {
        id: "enterprise-ux-motion-lab",
        name: "Enterprise UX Motion Lab",
        category: "frontend",
        year: "2026",
        summaryKey: "github_projects_page.projects.enterprise_ux_motion_lab.summary",
        highlightsKeys: [
            "github_projects_page.projects.enterprise_ux_motion_lab.highlights.motion",
            "github_projects_page.projects.enterprise_ux_motion_lab.highlights.workflow",
            "github_projects_page.projects.enterprise_ux_motion_lab.highlights.quality"
        ],
        tech: "React 19, TypeScript 6, Vite 8, Motion 12, functional micro-interactions, reduced motion, command palette, Vitest, Testing Library, Playwright, axe, TypeDoc, GitHub Actions, GitHub Pages",
        links: [
            {
                type: "repository",
                href: "https://github.com/DanieleMasone/Enterprise-UX-Motion-Lab"
            },
            {
                type: "live",
                href: "https://danielemasone.github.io/enterprise-ux-motion-lab/"
            },
            {
                type: "documentation",
                href: "https://danielemasone.github.io/enterprise-ux-motion-lab/docs/"
            },
            {
                type: "coverage",
                href: "https://danielemasone.github.io/enterprise-ux-motion-lab/coverage/"
            }
        ]
    },
    {
        id: "form-schema-runtime",
        name: "Form Schema Runtime",
        category: "frontend",
        year: "2026",
        summaryKey: "github_projects_page.projects.form_schema_runtime.summary",
        highlightsKeys: [
            "github_projects_page.projects.form_schema_runtime.highlights.runtime",
            "github_projects_page.projects.form_schema_runtime.highlights.accessibility",
            "github_projects_page.projects.form_schema_runtime.highlights.delivery"
        ],
        tech: "TypeScript 6, Vite 8 library mode, npm, declarative schemas, DOM APIs, native form controls, custom validators, custom renderers, Vitest, Playwright, axe, TypeDoc, GitHub Actions, GitHub Pages",
        links: [
            {
                type: "repository",
                href: "https://github.com/DanieleMasone/form-schema-runtime"
            },
            {
                type: "live",
                href: "https://danielemasone.github.io/form-schema-runtime/"
            },
            {
                type: "package",
                registry: "npm",
                href: "https://www.npmjs.com/package/form-schema-runtime"
            },
            {
                type: "documentation",
                href: "https://danielemasone.github.io/form-schema-runtime/api/"
            },
            {
                type: "coverage",
                href: "https://danielemasone.github.io/form-schema-runtime/coverage/"
            }
        ]
    },
    {
        id: "ui-headless-runtime",
        name: "UI Headless Runtime",
        category: "frontend",
        year: "2026",
        summaryKey: "github_projects_page.projects.ui_headless_runtime.summary",
        highlightsKeys: [
            "github_projects_page.projects.ui_headless_runtime.highlights.runtime",
            "github_projects_page.projects.ui_headless_runtime.highlights.accessibility",
            "github_projects_page.projects.ui_headless_runtime.highlights.delivery"
        ],
        tech: "TypeScript 6, Vite 8 library mode, npm, zero runtime dependencies, WAI-ARIA interaction patterns, focus and overlay management, API Extractor, Vitest, Playwright, axe, TypeDoc, GitHub Actions, GitHub Pages",
        links: [
            {
                type: "repository",
                href: "https://github.com/DanieleMasone/ui-headless-runtime"
            },
            {
                type: "live",
                href: "https://danielemasone.github.io/ui-headless-runtime/"
            },
            {
                type: "package",
                registry: "npm",
                href: "https://www.npmjs.com/package/ui-headless-runtime"
            },
            {
                type: "documentation",
                href: "https://danielemasone.github.io/ui-headless-runtime/api/"
            },
            {
                type: "coverage",
                href: "https://danielemasone.github.io/ui-headless-runtime/coverage/"
            }
        ]
    },
    {
        id: "saas-analytics-dashboard",
        name: "SaaS Analytics Dashboard",
        category: "frontend",
        year: "2026",
        summaryKey: "github_projects_page.projects.saas_analytics_dashboard.summary",
        highlightsKeys: [
            "github_projects_page.projects.saas_analytics_dashboard.highlights.product",
            "github_projects_page.projects.saas_analytics_dashboard.highlights.data",
            "github_projects_page.projects.saas_analytics_dashboard.highlights.delivery"
        ],
        tech: "Next.js 16, React 19, TypeScript 5, TanStack Query, Recharts, Tailwind CSS 4, Vitest, Testing Library, Playwright, V8 coverage, TypeDoc, ESLint, GitHub Actions, GitHub Pages",
        links: [
            {
                type: "repository",
                href: "https://github.com/DanieleMasone/saas-analytics-dashboard"
            },
            {
                type: "live",
                href: "https://danielemasone.github.io/saas-analytics-dashboard/"
            },
            {
                type: "documentation",
                href: "https://danielemasone.github.io/saas-analytics-dashboard/reference/"
            },
            {
                type: "coverage",
                href: "https://danielemasone.github.io/saas-analytics-dashboard/coverage/"
            }
        ]
    },
    {
        id: "headless-commerce",
        name: "Headless Commerce",
        category: "frontend",
        year: "2026",
        summaryKey: "github_projects_page.projects.headless_commerce.summary",
        highlightsKeys: [
            "github_projects_page.projects.headless_commerce.highlights.static_export",
            "github_projects_page.projects.headless_commerce.highlights.commerce_ux",
            "github_projects_page.projects.headless_commerce.highlights.quality"
        ],
        tech: "Next.js 16, React 19, TypeScript 6, Tailwind CSS 4, localStorage, Vitest, Testing Library, Playwright, TypeDoc, ESLint, Prettier, GitHub Actions, GitHub Pages",
        links: [
            {
                type: "repository",
                href: "https://github.com/DanieleMasone/headless-commerce"
            },
            {
                type: "live",
                href: "https://danielemasone.github.io/headless-commerce/"
            },
            {
                type: "documentation",
                href: "https://danielemasone.github.io/headless-commerce/docs/"
            },
            {
                type: "coverage",
                href: "https://danielemasone.github.io/headless-commerce/coverage/"
            }
        ]
    },
    {
        id: "enterprise-data-workbench",
        name: "Enterprise Data Workbench",
        category: "frontend",
        year: "2026",
        summaryKey: "github_projects_page.projects.enterprise_data_workbench.summary",
        highlightsKeys: [
            "github_projects_page.projects.enterprise_data_workbench.highlights.local_first",
            "github_projects_page.projects.enterprise_data_workbench.highlights.workspace_ux",
            "github_projects_page.projects.enterprise_data_workbench.highlights.delivery"
        ],
        tech: "React 19, TypeScript 6, Vite 8, Zustand, Dexie, IndexedDB, dnd-kit, Vitest, Testing Library, Playwright, axe, TypeDoc, ESLint, Prettier, GitHub Actions, GitHub Pages",
        links: [
            {
                type: "repository",
                href: "https://github.com/DanieleMasone/enterprise-data-workbench"
            },
            {
                type: "live",
                href: "https://danielemasone.github.io/enterprise-data-workbench/"
            },
            {
                type: "documentation",
                href: "https://danielemasone.github.io/enterprise-data-workbench/docs/"
            },
            {
                type: "coverage",
                href: "https://danielemasone.github.io/enterprise-data-workbench/coverage/"
            }
        ]
    },
    {
        id: "portfolio-online-cv",
        name: "Portfolio & Online CV",
        category: "frontend",
        year: "2026",
        summaryKey: "github_projects_page.projects.portfolio.summary",
        highlightsKeys: [
            "github_projects_page.projects.portfolio.highlights.positioning",
            "github_projects_page.projects.portfolio.highlights.seo",
            "github_projects_page.projects.portfolio.highlights.documentation"
        ],
        tech: "React 19, Vite 8, React Router 7, Tailwind CSS 3, Headless UI, i18next, Chart.js, Vitest, Testing Library, Playwright, axe, V8 coverage, JSDoc, Docdash, GitHub Actions, GitHub Pages",
        links: [
            {
                type: "repository",
                href: "https://github.com/DanieleMasone/ingdanielemasone"
            },
            {
                type: "live",
                href: "https://danielemasone.github.io/ingdanielemasone/"
            },
            {
                type: "documentation",
                href: "https://danielemasone.github.io/ingdanielemasone/docs/"
            },
            {
                type: "coverage",
                href: "https://danielemasone.github.io/ingdanielemasone/test-coverage/"
            }
        ]
    }
];
