import React from "react";
import {fireEvent, render, screen, waitFor, within} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";
import {vi} from "vitest";
import GithubProjects from "./GithubProjects";
import * as service from "@/services/portfolioService";
import {githubProjects} from "@/mock/githubProjects";
import english from "@/locales/en/translation.json";

const ADOPTION_EVIDENCE_URL = "https://github.com/DanieleMasone/enterprise-architecture-rules/blob/main/docs/consumer-examples.md#published-100-integrations";
const SPRING_MODULITH_PROJECT_ID = "spring-modulith-order-platform";
const SPRING_MODULITH_REPOSITORY_URL = "https://github.com/DanieleMasone/spring-modulith-order-platform";
const SPRING_MODULITH_LIVE_URL = "https://danielemasone.github.io/spring-modulith-order-platform/";
const SPRING_MODULITH_JAVADOC_URL = "https://danielemasone.github.io/spring-modulith-order-platform/javadoc/";
const SPRING_MODULITH_COVERAGE_URL = "https://danielemasone.github.io/spring-modulith-order-platform/jacoco/";
const FRONTEND_PERFORMANCE_PROJECT_ID = "frontend-performance-lab";
const FRONTEND_PERFORMANCE_REPOSITORY_URL = "https://github.com/DanieleMasone/frontend-performance-lab";
const FRONTEND_PERFORMANCE_LIVE_URL = "https://danielemasone.github.io/frontend-performance-lab/";
const FRONTEND_PERFORMANCE_TYPEDOC_URL = "https://danielemasone.github.io/frontend-performance-lab/typedoc/";
const FRONTEND_PERFORMANCE_COVERAGE_URL = "https://danielemasone.github.io/frontend-performance-lab/coverage/";
const ENTERPRISE_UX_MOTION_PROJECT_ID = "enterprise-ux-motion-lab";
const ENTERPRISE_UX_MOTION_REPOSITORY_URL = "https://github.com/DanieleMasone/Enterprise-UX-Motion-Lab";
const ENTERPRISE_UX_MOTION_LIVE_URL = "https://danielemasone.github.io/enterprise-ux-motion-lab/";
const ENTERPRISE_UX_MOTION_DOCS_URL = "https://danielemasone.github.io/enterprise-ux-motion-lab/docs/";
const ENTERPRISE_UX_MOTION_COVERAGE_URL = "https://danielemasone.github.io/enterprise-ux-motion-lab/coverage/";
const FORM_SCHEMA_RUNTIME_PROJECT_ID = "form-schema-runtime";
const FORM_SCHEMA_RUNTIME_REPOSITORY_URL = "https://github.com/DanieleMasone/form-schema-runtime";
const FORM_SCHEMA_RUNTIME_LIVE_URL = "https://danielemasone.github.io/form-schema-runtime/";
const FORM_SCHEMA_RUNTIME_NPM_URL = "https://www.npmjs.com/package/form-schema-runtime";
const FORM_SCHEMA_RUNTIME_API_DOCS_URL = "https://danielemasone.github.io/form-schema-runtime/api/";
const FORM_SCHEMA_RUNTIME_COVERAGE_URL = "https://danielemasone.github.io/form-schema-runtime/coverage/";
const UI_HEADLESS_RUNTIME_PROJECT_ID = "ui-headless-runtime";
const UI_HEADLESS_RUNTIME_REPOSITORY_URL = "https://github.com/DanieleMasone/ui-headless-runtime";
const UI_HEADLESS_RUNTIME_LIVE_URL = "https://danielemasone.github.io/ui-headless-runtime/";
const UI_HEADLESS_RUNTIME_NPM_URL = "https://www.npmjs.com/package/ui-headless-runtime";
const UI_HEADLESS_RUNTIME_API_DOCS_URL = "https://danielemasone.github.io/ui-headless-runtime/api/";
const UI_HEADLESS_RUNTIME_COVERAGE_URL = "https://danielemasone.github.io/ui-headless-runtime/coverage/";
const EXPECTED_PROJECT_IDS = [
    "enterprise-architecture-rules",
    "spring-modulith-order-platform",
    "modular-monolith-ecommerce",
    "identity-service",
    "order-events-service",
    "react-bff-gateway",
    "frontend-performance-lab",
    "enterprise-ux-motion-lab",
    "form-schema-runtime",
    "ui-headless-runtime",
    "saas-analytics-dashboard",
    "headless-commerce",
    "enterprise-data-workbench",
    "portfolio-online-cv"
];
const SUPPORTED_RESOURCE_TYPES = new Set([
    "repository",
    "live",
    "package",
    "documentation",
    "coverage",
    "adoption"
]);
const EXPECTED_PACKAGE_REGISTRIES = {
    "enterprise-architecture-rules": "maven-central",
    "form-schema-runtime": "npm",
    "ui-headless-runtime": "npm"
};

vi.mock("react-i18next", () => ({
    useTranslation: () => ({
        t: (key, options = {}) => {
            const {links, projects} = english.github_projects_page;
            const libraryHighlights = projects.enterprise_architecture_rules.highlights;
            const translations = {
                "github_projects_page.title": "GitHub Projects",
                "github_projects_page.intro": "Inspectable repositories with code, tests and documentation.",
                "github_projects_page.empty": "No GitHub projects are available.",
                "github_projects_page.filter_label": "Filter GitHub projects by category",
                "github_projects_page.highlights_label": `Highlights for ${options.project}`,
                "collection.range_summary": `${options.start}–${options.end} of ${options.total} ${options.label}`,
                "collection.range_announcement": `Showing items ${options.start} to ${options.end} of ${options.total} ${options.label}.`,
                "github_projects_page.collection_label_one": "repository",
                "github_projects_page.collection_label_many": "repositories",
                "github_projects_page.categories.all": "All",
                "github_projects_page.categories.frontend": "Frontend",
                "github_projects_page.categories.backend": "Backend",
                "github_projects_page.links.repository": "Repository",
                "github_projects_page.links.live": "Live",
                "github_projects_page.links.package.npm": "npm",
                "github_projects_page.links.package.npm_aria": "npm package",
                "github_projects_page.links.package.maven-central": "Maven Central",
                "github_projects_page.links.package.maven-central_aria": "Artifact on Maven Central",
                "github_projects_page.links.documentation": "Docs",
                "github_projects_page.links.coverage": "Coverage",
                "github_projects_page.links.adoption": links.adoption,
                "github_projects_page.links.adoption_aria": links.adoption_aria,
                "github_projects_page.projects.enterprise_architecture_rules.highlights.boundaries": libraryHighlights.boundaries,
                "github_projects_page.projects.enterprise_architecture_rules.highlights.adoption": libraryHighlights.adoption,
                "github_projects_page.projects.enterprise_architecture_rules.highlights.delivery": libraryHighlights.delivery,
                "github_projects_page.projects.spring_modulith_order_platform.summary": "Spring Modulith backend summary.",
                "github_projects_page.projects.spring_modulith_order_platform.highlights.architecture": "Module boundaries verified by Spring Modulith.",
                "github_projects_page.projects.spring_modulith_order_platform.highlights.contract": "OpenAPI-first contract with PostgreSQL persistence.",
                "github_projects_page.projects.spring_modulith_order_platform.highlights.quality": "Testcontainers, JaCoCo, Javadoc and Pages quality gates.",
                "github_projects_page.projects.frontend_performance_lab.summary": "Frontend performance lab summary.",
                "github_projects_page.projects.frontend_performance_lab.highlights.comparison": "Slow and optimized comparison.",
                "github_projects_page.projects.frontend_performance_lab.highlights.optimization": "Targeted performance optimization.",
                "github_projects_page.projects.frontend_performance_lab.highlights.quality": "TypeDoc and Playwright quality gates.",
                "github_projects_page.projects.enterprise_ux_motion_lab.summary": "Enterprise UX motion lab summary.",
                "github_projects_page.projects.enterprise_ux_motion_lab.highlights.motion": "Functional motion tokens.",
                "github_projects_page.projects.enterprise_ux_motion_lab.highlights.workflow": "Command palette and dense workflows.",
                "github_projects_page.projects.enterprise_ux_motion_lab.highlights.quality": "Accessible tests and published docs.",
                "github_projects_page.projects.form_schema_runtime.summary": "Form schema runtime summary.",
                "github_projects_page.projects.form_schema_runtime.highlights.runtime": "Framework-agnostic runtime.",
                "github_projects_page.projects.form_schema_runtime.highlights.accessibility": "Accessible native form controls.",
                "github_projects_page.projects.form_schema_runtime.highlights.delivery": "npm package and public API docs.",
                "github_projects_page.projects.ui_headless_runtime.summary": "UI headless runtime summary.",
                "github_projects_page.projects.ui_headless_runtime.highlights.runtime": "Headless controller runtime.",
                "github_projects_page.projects.ui_headless_runtime.highlights.accessibility": "WAI-ARIA keyboard behavior.",
                "github_projects_page.projects.ui_headless_runtime.highlights.delivery": "npm package and API docs quality gates.",
                "github_projects_page.projects.identity_service.summary": "Identity backend summary.",
                "github_projects_page.projects.identity_service.highlights.contract": "OpenAPI contract.",
                "github_projects_page.projects.identity_service.highlights.architecture": "Layered Spring architecture.",
                "github_projects_page.projects.identity_service.highlights.quality": "Testcontainers quality.",
                "github_projects_page.projects.headless_commerce.summary": "Static commerce frontend summary.",
                "github_projects_page.projects.headless_commerce.highlights.static_export": "Static GitHub Pages export.",
                "github_projects_page.projects.headless_commerce.highlights.commerce_ux": "Accessible cart UX.",
                "github_projects_page.projects.headless_commerce.highlights.quality": "Playwright and TypeDoc quality.",
                "github_projects_page.projects.portfolio.summary": "Portfolio summary.",
                "github_projects_page.projects.portfolio.highlights.positioning": "Portfolio positioning.",
                "github_projects_page.projects.portfolio.highlights.seo": "GitHub Pages SEO.",
                "github_projects_page.projects.portfolio.highlights.documentation": "Published docs.",
                "seo.githubProjects.title": "GitHub Projects - Daniele Masone",
                "seo.githubProjects.description": "Public GitHub repositories.",
                show_technologies: "Show technologies",
                previous: "Previous",
                next: "Next",
                error_generic: "Generic error"
            };

            return translations[key] || key;
        },
        i18n: {resolvedLanguage: "en"}
    })
}));

vi.mock("simple-icons", () => ({
    siGithub: {
        title: "GitHub",
        slug: "github",
        hex: "181717",
        path: "M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.207 11.387"
    },
    siUdemy: ({className}) => <svg aria-hidden="true" className={className}/>,
    siX: ({className}) => <svg aria-hidden="true" className={className}/>,
    siInstagram: ({className}) => <svg aria-hidden="true" className={className}/>,
    siFacebook: ({className}) => <svg aria-hidden="true" className={className}/>
}));

vi.mock("framer-motion", () => ({
    motion: {
        div: ({children, layout, initial, animate, exit, transition, variants, whileHover, whileTap, ...rest}) => (
            <div {...rest}>{children}</div>
        ),
    },
    AnimatePresence: ({children}) => <>{children}</>,
    useIsPresent: () => true,
    useReducedMotion: () => false,
}));

vi.mock("@/components/loading/Loading", () => ({
    Loading: () => <div role="status">loading</div>,
}));

vi.mock("@/components/errorState/ErrorState", () => ({
    ErrorState: ({message, onRetry}) => (
        <div>
            <span>{message}</span>
            <button onClick={onRetry}>retry</button>
        </div>
    ),
}));

const mockGithubProjects = [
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
        tech: "Java 21, Spring Boot 4, OpenAPI",
        links: [
            {type: "repository", href: "https://github.com/DanieleMasone/identity-service"},
            {type: "live", href: "https://danielemasone.github.io/identity-service/"},
            {type: "documentation", href: "https://danielemasone.github.io/identity-service/openapi/"},
            {type: "coverage", href: "https://danielemasone.github.io/identity-service/coverage/"}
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
        tech: "Next.js App Router, TypeScript, Playwright",
        links: [
            {type: "repository", href: "https://github.com/DanieleMasone/headless-commerce"},
            {type: "live", href: "https://danielemasone.github.io/headless-commerce/"},
            {type: "documentation", href: "https://danielemasone.github.io/headless-commerce/docs/"},
            {type: "coverage", href: "https://danielemasone.github.io/headless-commerce/coverage/"}
        ]
    },
    {
        id: "portfolio-online-cv",
        name: "Portfolio & Online CV",
        category: "frontend",
        summaryKey: "github_projects_page.projects.portfolio.summary",
        highlightsKeys: [
            "github_projects_page.projects.portfolio.highlights.positioning",
            "github_projects_page.projects.portfolio.highlights.seo",
            "github_projects_page.projects.portfolio.highlights.documentation"
        ],
        year: "2026",
        tech: "React 19, Vite 8, Vitest, Playwright",
        links: [
            {type: "repository", href: "https://github.com/DanieleMasone/ingdanielemasone"},
            {type: "live", href: "https://danielemasone.github.io/ingdanielemasone/"},
            {type: "documentation", href: "https://danielemasone.github.io/ingdanielemasone/docs/"},
            {type: "coverage", href: "https://danielemasone.github.io/ingdanielemasone/test-coverage/"}
        ]
    }
];

function renderGithubProjects() {
    return render(
        <MemoryRouter initialEntries={["/github-projects"]}>
            <GithubProjects/>
        </MemoryRouter>
    );
}

describe("GithubProjects", () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    test("keeps the curated production dataset ordered and structurally valid", () => {
        const projectIds = githubProjects.map((project) => project.id);

        expect(projectIds).toEqual(EXPECTED_PROJECT_IDS);
        expect(new Set(projectIds).size).toBe(projectIds.length);
        expect(githubProjects.filter((project) => project.category === "backend")).toHaveLength(6);
        expect(githubProjects.filter((project) => project.category === "frontend")).toHaveLength(8);

        for (const project of githubProjects) {
            expect(project.name.trim()).not.toBe("");
            expect(["frontend", "backend"]).toContain(project.category);
            expect(project.year).toMatch(/^\d{4}$/);
            expect(project.summaryKey).toMatch(/^github_projects_page\.projects\..+\.summary$/);
            expect(project.highlightsKeys).toHaveLength(3);
            expect(new Set(project.highlightsKeys).size).toBe(3);
            expect(project.tech.trim()).not.toBe("");
            expect(project.links.some((link) => link.type === "repository")).toBe(true);
            expect(new Set(project.links.map((link) => link.type)).size).toBe(project.links.length);

            for (const link of project.links) {
                expect(SUPPORTED_RESOURCE_TYPES.has(link.type)).toBe(true);
                expect(new URL(link.href).protocol).toBe("https:");
            }
        }

        const registriesByProject = Object.fromEntries(githubProjects.flatMap((project) =>
            project.links.filter((link) => link.type === "package")
                .map((link) => [project.id, link.registry])
        ));
        expect(registriesByProject).toEqual(EXPECTED_PACKAGE_REGISTRIES);
    });

    test("identifies each backend consumer and keeps adoption evidence on the library card", () => {
        const consumers = githubProjects.filter((project) => project.tech.split(", ")
            .includes("Enterprise Architecture Rules"));
        expect(consumers.map(({id, category}) => [id, category])).toEqual([
            ["spring-modulith-order-platform", "backend"],
            ["modular-monolith-ecommerce", "backend"],
            ["identity-service", "backend"],
            ["order-events-service", "backend"],
            ["react-bff-gateway", "backend"]
        ]);
        expect(githubProjects.flatMap((project) =>
            project.links.filter((link) => link.type === "adoption").map((link) => [project.id, link])
        )).toEqual([["enterprise-architecture-rules", {type: "adoption", href: ADOPTION_EVIDENCE_URL}]]);
    });

    test("shows Enterprise Architecture Rules first with its resources and includes it in the Backend filter", async () => {
        vi.spyOn(service, "getGithubProjects").mockResolvedValueOnce(githubProjects);
        expect(githubProjects[0]).toMatchObject({
            name: "Enterprise Architecture Rules",
            category: "backend",
            year: "2026"
        });
        renderGithubProjects();

        const projectName = "Enterprise Architecture Rules";
        const card = await screen.findByRole("region", {name: projectName});
        expect(within(card).getAllByRole("link")).toHaveLength(6);
        const destinations = {
            "Repository": "https://github.com/DanieleMasone/enterprise-architecture-rules",
            "Live": "https://danielemasone.github.io/enterprise-architecture-rules/",
            "Artifact on Maven Central": "https://central.sonatype.com/artifact/io.github.danielemasone/enterprise-architecture-rules",
            "Docs": "https://danielemasone.github.io/enterprise-architecture-rules/javadoc/",
            "Coverage": "https://danielemasone.github.io/enterprise-architecture-rules/coverage/",
            "Integrations and CI evidence": ADOPTION_EVIDENCE_URL
        };
        for (const [label, href] of Object.entries(destinations)) {
            const link = within(card).getByRole("link", {name: `${label}: ${projectName}`});
            expect(link).toHaveAttribute("href", href);
            expect(link).toHaveAttribute("rel", "noopener noreferrer");
        }
        expect(within(card).getByText("Maven Central")).toBeVisible();
        expect(within(card).getByText("Integrations", {exact: true})).toBeVisible();
        const highlights = within(card).getByRole("list", {name: `Highlights for ${projectName}`});
        expect(within(highlights).getAllByRole("listitem")).toHaveLength(3);
        expect(highlights).toHaveTextContent(/backend portfolio projects.*architecture tests run by CI/i);
        expect(highlights).toHaveTextContent(/1\.0\.0 on Maven Central.*Java 21 and 25/);
        expect(screen.getByText("1–3 of 14 repositories")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", {name: "Backend"}));
        expect(screen.getByText("1–3 of 6 repositories")).toBeInTheDocument();
        expect(await screen.findByRole("heading", {name: projectName})).toBeVisible();
        fireEvent.click(screen.getByRole("button", {name: "Frontend"}));
        expect(screen.getByText("1–3 of 8 repositories")).toBeInTheDocument();
        await waitFor(() => expect(screen.queryByRole("heading", {name: projectName})).not.toBeInTheDocument());
    });

    test("shows loading while repositories are fetched", () => {
        vi.spyOn(service, "getGithubProjects").mockReturnValueOnce(new Promise(() => {
        }));

        renderGithubProjects();

        expect(screen.getByRole("status")).toBeInTheDocument();
    });

    test("renders public repository cards with accessible external links", async () => {
        vi.spyOn(service, "getGithubProjects").mockResolvedValueOnce(mockGithubProjects);

        renderGithubProjects();

        expect(await screen.findByRole("heading", {name: "GitHub Projects"})).toBeInTheDocument();
        const intro = screen.getByText("Inspectable repositories with code, tests and documentation.");
        expect(intro).toBeInTheDocument();
        expect(intro).toHaveClass("max-w-3xl", "text-base", "leading-7");
        expect(screen.getByText("Identity Service API")).toBeInTheDocument();
        expect(screen.getByText("Headless Commerce")).toBeInTheDocument();
        expect(screen.getByText("Portfolio & Online CV")).toBeInTheDocument();

        const repository = screen.getByRole("link", {name: "Repository: Identity Service API"});
        expect(repository).toHaveAttribute("href", "https://github.com/DanieleMasone/identity-service");
        expect(repository).toHaveAttribute("target", "_blank");
        expect(repository).toHaveAttribute("rel", "noopener noreferrer");

        expect(screen.getByRole("link", {name: "Docs: Identity Service API"}))
            .toHaveAttribute("href", "https://danielemasone.github.io/identity-service/openapi/");
        expect(screen.getByRole("link", {name: "Coverage: Identity Service API"}))
            .toHaveAttribute("href", "https://danielemasone.github.io/identity-service/coverage/");
        expect(screen.getByRole("link", {name: "Live: Headless Commerce"}))
            .toHaveAttribute("href", "https://danielemasone.github.io/headless-commerce/");
        expect(screen.getByRole("link", {name: "Docs: Headless Commerce"}))
            .toHaveAttribute("href", "https://danielemasone.github.io/headless-commerce/docs/");
        expect(screen.getByRole("link", {name: "Coverage: Headless Commerce"}))
            .toHaveAttribute("href", "https://danielemasone.github.io/headless-commerce/coverage/");
    });

    test("renders the Spring Modulith project from production data with published resource links", async () => {
        const springModulithProject = githubProjects.find((project) => project.id === SPRING_MODULITH_PROJECT_ID);

        expect(springModulithProject).toMatchObject({
            name: "Spring Modulith Order Platform",
            category: "backend",
            year: "2026",
            summaryKey: "github_projects_page.projects.spring_modulith_order_platform.summary",
            highlightsKeys: [
                "github_projects_page.projects.spring_modulith_order_platform.highlights.architecture",
                "github_projects_page.projects.spring_modulith_order_platform.highlights.contract",
                "github_projects_page.projects.spring_modulith_order_platform.highlights.quality"
            ]
        });

        vi.spyOn(service, "getGithubProjects").mockResolvedValueOnce([springModulithProject]);

        renderGithubProjects();

        expect(await screen.findByRole("heading", {name: "Spring Modulith Order Platform"})).toBeInTheDocument();
        expect(screen.getByText("Spring Modulith backend summary.")).toBeInTheDocument();
        expect(screen.queryByText(/spring_modulith_order_platform/)).not.toBeInTheDocument();
        expect(screen.getByRole("link", {name: "Repository: Spring Modulith Order Platform"}))
            .toHaveAttribute("href", SPRING_MODULITH_REPOSITORY_URL);
        expect(screen.getByRole("link", {name: "Live: Spring Modulith Order Platform"}))
            .toHaveAttribute("href", SPRING_MODULITH_LIVE_URL);
        expect(screen.getByRole("link", {name: "Docs: Spring Modulith Order Platform"}))
            .toHaveAttribute("href", SPRING_MODULITH_JAVADOC_URL);
        expect(screen.getByRole("link", {name: "Coverage: Spring Modulith Order Platform"}))
            .toHaveAttribute("href", SPRING_MODULITH_COVERAGE_URL);
    });

    test("renders the new frontend lab projects from production data with published resource links", async () => {
        const frontendPerformanceProject = githubProjects.find((project) => project.id === FRONTEND_PERFORMANCE_PROJECT_ID);
        const enterpriseUxMotionProject = githubProjects.find((project) => project.id === ENTERPRISE_UX_MOTION_PROJECT_ID);

        expect(frontendPerformanceProject).toMatchObject({
            name: "Frontend Performance Engineering Lab",
            category: "frontend",
            year: "2026",
            summaryKey: "github_projects_page.projects.frontend_performance_lab.summary",
            highlightsKeys: [
                "github_projects_page.projects.frontend_performance_lab.highlights.comparison",
                "github_projects_page.projects.frontend_performance_lab.highlights.optimization",
                "github_projects_page.projects.frontend_performance_lab.highlights.quality"
            ]
        });
        expect(enterpriseUxMotionProject).toMatchObject({
            name: "Enterprise UX Motion Lab",
            category: "frontend",
            year: "2026",
            summaryKey: "github_projects_page.projects.enterprise_ux_motion_lab.summary",
            highlightsKeys: [
                "github_projects_page.projects.enterprise_ux_motion_lab.highlights.motion",
                "github_projects_page.projects.enterprise_ux_motion_lab.highlights.workflow",
                "github_projects_page.projects.enterprise_ux_motion_lab.highlights.quality"
            ]
        });

        vi.spyOn(service, "getGithubProjects")
            .mockResolvedValueOnce([frontendPerformanceProject, enterpriseUxMotionProject]);

        renderGithubProjects();

        expect(await screen.findByRole("heading", {name: "Frontend Performance Engineering Lab"}))
            .toBeInTheDocument();
        expect(screen.getByRole("heading", {name: "Enterprise UX Motion Lab"})).toBeInTheDocument();
        expect(screen.getByText("Frontend performance lab summary.")).toBeInTheDocument();
        expect(screen.getByText("Enterprise UX motion lab summary.")).toBeInTheDocument();
        expect(screen.queryByText(/frontend_performance_lab|enterprise_ux_motion_lab/)).not.toBeInTheDocument();

        expect(screen.getByRole("link", {name: "Repository: Frontend Performance Engineering Lab"}))
            .toHaveAttribute("href", FRONTEND_PERFORMANCE_REPOSITORY_URL);
        expect(screen.getByRole("link", {name: "Live: Frontend Performance Engineering Lab"}))
            .toHaveAttribute("href", FRONTEND_PERFORMANCE_LIVE_URL);
        expect(screen.getByRole("link", {name: "Docs: Frontend Performance Engineering Lab"}))
            .toHaveAttribute("href", FRONTEND_PERFORMANCE_TYPEDOC_URL);
        expect(screen.getByRole("link", {name: "Coverage: Frontend Performance Engineering Lab"}))
            .toHaveAttribute("href", FRONTEND_PERFORMANCE_COVERAGE_URL);

        expect(screen.getByRole("link", {name: "Repository: Enterprise UX Motion Lab"}))
            .toHaveAttribute("href", ENTERPRISE_UX_MOTION_REPOSITORY_URL);
        expect(screen.getByRole("link", {name: "Live: Enterprise UX Motion Lab"}))
            .toHaveAttribute("href", ENTERPRISE_UX_MOTION_LIVE_URL);
        expect(screen.getByRole("link", {name: "Docs: Enterprise UX Motion Lab"}))
            .toHaveAttribute("href", ENTERPRISE_UX_MOTION_DOCS_URL);
        expect(screen.getByRole("link", {name: "Coverage: Enterprise UX Motion Lab"}))
            .toHaveAttribute("href", ENTERPRISE_UX_MOTION_COVERAGE_URL);
    });

    test("renders Form Schema Runtime from production data with npm and published resource links", async () => {
        const formSchemaRuntimeProject = githubProjects.find((project) => project.id === FORM_SCHEMA_RUNTIME_PROJECT_ID);

        expect(formSchemaRuntimeProject).toMatchObject({
            name: "Form Schema Runtime",
            category: "frontend",
            year: "2026",
            summaryKey: "github_projects_page.projects.form_schema_runtime.summary",
            highlightsKeys: [
                "github_projects_page.projects.form_schema_runtime.highlights.runtime",
                "github_projects_page.projects.form_schema_runtime.highlights.accessibility",
                "github_projects_page.projects.form_schema_runtime.highlights.delivery"
            ]
        });

        vi.spyOn(service, "getGithubProjects").mockResolvedValueOnce([formSchemaRuntimeProject]);

        renderGithubProjects();

        expect(await screen.findByRole("heading", {name: "Form Schema Runtime"})).toBeInTheDocument();
        expect(screen.getByText("Form schema runtime summary.")).toBeInTheDocument();
        expect(screen.queryByText(/form_schema_runtime/)).not.toBeInTheDocument();

        expect(screen.getByRole("link", {name: "Repository: Form Schema Runtime"}))
            .toHaveAttribute("href", FORM_SCHEMA_RUNTIME_REPOSITORY_URL);
        expect(screen.getByRole("link", {name: "Live: Form Schema Runtime"}))
            .toHaveAttribute("href", FORM_SCHEMA_RUNTIME_LIVE_URL);
        expect(screen.getByRole("link", {name: "npm package: Form Schema Runtime"}))
            .toHaveAttribute("href", FORM_SCHEMA_RUNTIME_NPM_URL);
        expect(screen.getByRole("link", {name: "Docs: Form Schema Runtime"}))
            .toHaveAttribute("href", FORM_SCHEMA_RUNTIME_API_DOCS_URL);
        const coverage = screen.getByRole("link", {name: "Coverage: Form Schema Runtime"});
        expect(coverage).toHaveAttribute("href", FORM_SCHEMA_RUNTIME_COVERAGE_URL);
        expect(coverage).toHaveClass("sm:col-span-2");
    });

    test("renders UI Headless Runtime from production data with npm and published resource links", async () => {
        const uiHeadlessRuntimeProject = githubProjects.find((project) => project.id === UI_HEADLESS_RUNTIME_PROJECT_ID);

        expect(uiHeadlessRuntimeProject).toMatchObject({
            name: "UI Headless Runtime",
            category: "frontend",
            year: "2026",
            summaryKey: "github_projects_page.projects.ui_headless_runtime.summary",
            highlightsKeys: [
                "github_projects_page.projects.ui_headless_runtime.highlights.runtime",
                "github_projects_page.projects.ui_headless_runtime.highlights.accessibility",
                "github_projects_page.projects.ui_headless_runtime.highlights.delivery"
            ]
        });

        vi.spyOn(service, "getGithubProjects").mockResolvedValueOnce([uiHeadlessRuntimeProject]);

        renderGithubProjects();

        expect(await screen.findByRole("heading", {name: "UI Headless Runtime"})).toBeInTheDocument();
        expect(screen.getByText("UI headless runtime summary.")).toBeInTheDocument();
        expect(screen.getByText("Headless controller runtime.")).toBeInTheDocument();
        expect(screen.getByText("WAI-ARIA keyboard behavior.")).toBeInTheDocument();
        expect(screen.getByText("npm package and API docs quality gates.")).toBeInTheDocument();
        expect(screen.queryByText(/ui_headless_runtime/)).not.toBeInTheDocument();

        expect(screen.getByRole("link", {name: "Repository: UI Headless Runtime"}))
            .toHaveAttribute("href", UI_HEADLESS_RUNTIME_REPOSITORY_URL);
        expect(screen.getByRole("link", {name: "Live: UI Headless Runtime"}))
            .toHaveAttribute("href", UI_HEADLESS_RUNTIME_LIVE_URL);
        expect(screen.getByRole("link", {name: "npm package: UI Headless Runtime"}))
            .toHaveAttribute("href", UI_HEADLESS_RUNTIME_NPM_URL);
        expect(screen.getByRole("link", {name: "Docs: UI Headless Runtime"}))
            .toHaveAttribute("href", UI_HEADLESS_RUNTIME_API_DOCS_URL);
        const coverage = screen.getByRole("link", {name: "Coverage: UI Headless Runtime"});
        expect(coverage).toHaveAttribute("href", UI_HEADLESS_RUNTIME_COVERAGE_URL);
        expect(coverage).toHaveClass("sm:col-span-2");
    });

    test("keeps public resource links aligned with published repository READMEs", () => {
        const byType = (projectId, type) =>
            githubProjects.find((project) => project.id === projectId)
                ?.links.find((link) => link.type === type)
                ?.href;

        expect(byType("spring-modulith-order-platform", "repository"))
            .toBe(SPRING_MODULITH_REPOSITORY_URL);
        expect(byType("spring-modulith-order-platform", "live"))
            .toBe(SPRING_MODULITH_LIVE_URL);
        expect(byType("spring-modulith-order-platform", "documentation"))
            .toBe(SPRING_MODULITH_JAVADOC_URL);
        expect(byType("spring-modulith-order-platform", "coverage"))
            .toBe(SPRING_MODULITH_COVERAGE_URL);
        expect(byType("frontend-performance-lab", "repository"))
            .toBe(FRONTEND_PERFORMANCE_REPOSITORY_URL);
        expect(byType("frontend-performance-lab", "live"))
            .toBe(FRONTEND_PERFORMANCE_LIVE_URL);
        expect(byType("frontend-performance-lab", "documentation"))
            .toBe(FRONTEND_PERFORMANCE_TYPEDOC_URL);
        expect(byType("frontend-performance-lab", "coverage"))
            .toBe(FRONTEND_PERFORMANCE_COVERAGE_URL);
        expect(byType("enterprise-ux-motion-lab", "repository"))
            .toBe(ENTERPRISE_UX_MOTION_REPOSITORY_URL);
        expect(byType("enterprise-ux-motion-lab", "live"))
            .toBe(ENTERPRISE_UX_MOTION_LIVE_URL);
        expect(byType("enterprise-ux-motion-lab", "documentation"))
            .toBe(ENTERPRISE_UX_MOTION_DOCS_URL);
        expect(byType("enterprise-ux-motion-lab", "coverage"))
            .toBe(ENTERPRISE_UX_MOTION_COVERAGE_URL);
        expect(byType("form-schema-runtime", "repository"))
            .toBe(FORM_SCHEMA_RUNTIME_REPOSITORY_URL);
        expect(byType("form-schema-runtime", "live"))
            .toBe(FORM_SCHEMA_RUNTIME_LIVE_URL);
        expect(byType("form-schema-runtime", "package"))
            .toBe(FORM_SCHEMA_RUNTIME_NPM_URL);
        expect(byType("form-schema-runtime", "documentation"))
            .toBe(FORM_SCHEMA_RUNTIME_API_DOCS_URL);
        expect(byType("form-schema-runtime", "coverage"))
            .toBe(FORM_SCHEMA_RUNTIME_COVERAGE_URL);
        expect(byType("ui-headless-runtime", "repository"))
            .toBe(UI_HEADLESS_RUNTIME_REPOSITORY_URL);
        expect(byType("ui-headless-runtime", "live"))
            .toBe(UI_HEADLESS_RUNTIME_LIVE_URL);
        expect(byType("ui-headless-runtime", "package"))
            .toBe(UI_HEADLESS_RUNTIME_NPM_URL);
        expect(byType("ui-headless-runtime", "documentation"))
            .toBe(UI_HEADLESS_RUNTIME_API_DOCS_URL);
        expect(byType("ui-headless-runtime", "coverage"))
            .toBe(UI_HEADLESS_RUNTIME_COVERAGE_URL);
        expect(byType("modular-monolith-ecommerce", "live"))
            .toBe("https://danielemasone.github.io/modular-monolith-ecommerce/");
        expect(byType("modular-monolith-ecommerce", "documentation"))
            .toBe("https://danielemasone.github.io/modular-monolith-ecommerce/docs/");
        expect(byType("modular-monolith-ecommerce", "coverage"))
            .toBe("https://danielemasone.github.io/modular-monolith-ecommerce/coverage/");
        expect(byType("identity-service", "documentation"))
            .toBe("https://danielemasone.github.io/identity-service/openapi/");
        expect(byType("identity-service", "coverage"))
            .toBe("https://danielemasone.github.io/identity-service/coverage/");
        expect(byType("order-events-service", "live"))
            .toBe("https://danielemasone.github.io/order-events-service/");
        expect(byType("order-events-service", "documentation"))
            .toBe("https://danielemasone.github.io/order-events-service/openapi/");
        expect(byType("order-events-service", "coverage"))
            .toBe("https://danielemasone.github.io/order-events-service/jacoco/");
        expect(byType("saas-analytics-dashboard", "documentation"))
            .toBe("https://danielemasone.github.io/saas-analytics-dashboard/reference/");
        expect(byType("saas-analytics-dashboard", "coverage"))
            .toBe("https://danielemasone.github.io/saas-analytics-dashboard/coverage/");
        expect(byType("headless-commerce", "documentation"))
            .toBe("https://danielemasone.github.io/headless-commerce/docs/");
        expect(byType("headless-commerce", "coverage"))
            .toBe("https://danielemasone.github.io/headless-commerce/coverage/");
        expect(byType("react-bff-gateway", "live"))
            .toBe("https://danielemasone.github.io/react-bff-gateway/");
        expect(byType("react-bff-gateway", "documentation"))
            .toBe("https://danielemasone.github.io/react-bff-gateway/swagger-ui/");
        expect(byType("react-bff-gateway", "coverage"))
            .toBe("https://danielemasone.github.io/react-bff-gateway/coverage/");
        expect(byType("enterprise-data-workbench", "live"))
            .toBe("https://danielemasone.github.io/enterprise-data-workbench/");
        expect(byType("enterprise-data-workbench", "documentation"))
            .toBe("https://danielemasone.github.io/enterprise-data-workbench/docs/");
        expect(byType("enterprise-data-workbench", "coverage"))
            .toBe("https://danielemasone.github.io/enterprise-data-workbench/coverage/");
        expect(byType("portfolio-online-cv", "documentation"))
            .toBe("https://danielemasone.github.io/ingdanielemasone/docs/");
        expect(byType("portfolio-online-cv", "coverage"))
            .toBe("https://danielemasone.github.io/ingdanielemasone/test-coverage/");
    });

    test("keeps major stack generations and unversioned tooling in the technology badges", () => {
        const techByProject = (projectId) =>
            githubProjects.find((project) => project.id === projectId).tech.split(", ");

        for (const project of githubProjects) {
            const labels = project.tech.split(", ");
            expect(new Set(labels).size, project.id).toBe(labels.length);
            if (project.id === "enterprise-architecture-rules") {
                expect(labels).toEqual(expect.arrayContaining(["Java 21", "ArchUnit", "JUnit", "Maven", "Maven Central"]));
                expect(labels.join(", ")).not.toMatch(/Spring Boot|Spring Modulith|PostgreSQL|Java 25/);
            } else if (project.category === "backend") {
                expect(labels.filter((label) => label.startsWith("Spring Boot")), project.id)
                    .toEqual(["Spring Boot 4"]);
                expect(labels.filter((label) => label.startsWith("PostgreSQL")), project.id)
                    .toEqual(project.id === "react-bff-gateway" ? [] : ["PostgreSQL"]);
            } else {
                expect(labels.filter((label) => label.startsWith("Vitest")), project.id)
                    .toEqual(["Vitest"]);
            }
        }

        expect(techByProject("saas-analytics-dashboard")).toEqual(expect.arrayContaining([
            "Playwright", "TypeScript 5", "Tailwind CSS 4"
        ]));
        expect(techByProject("spring-modulith-order-platform")).toContain("Spring Modulith 2");
        expect(techByProject("frontend-performance-lab")).toContain("TypeScript 6");
        expect(techByProject("frontend-performance-lab")).toContain("Browser Performance API");
        expect(techByProject("enterprise-ux-motion-lab")).toContain("Motion 12");
        expect(techByProject("enterprise-ux-motion-lab")).toContain("reduced motion");
        expect(techByProject("form-schema-runtime")).toContain("npm");
        expect(techByProject("form-schema-runtime")).toContain("DOM APIs");
        expect(techByProject("ui-headless-runtime")).toContain("zero runtime dependencies");
        expect(techByProject("ui-headless-runtime")).toContain("API Extractor");
        expect(techByProject("ui-headless-runtime")).toContain("WAI-ARIA interaction patterns");
        expect(techByProject("order-events-service")).toContain("Spring Kafka");
        expect(techByProject("order-events-service")).toContain("RFC 9457 Problem Details");
        expect(techByProject("enterprise-data-workbench")).toContain("Playwright");
        expect(techByProject("enterprise-data-workbench")).toContain("dnd-kit");
        expect(techByProject("headless-commerce")).toEqual(expect.arrayContaining([
            "TypeScript 6", "Tailwind CSS 4"
        ]));
        expect(techByProject("portfolio-online-cv")).toEqual(expect.arrayContaining([
            "Playwright", "axe", "Tailwind CSS 3", "Headless UI"
        ]));
    });

    test("filters repositories by category", async () => {
        vi.spyOn(service, "getGithubProjects").mockResolvedValueOnce(mockGithubProjects);

        renderGithubProjects();

        await screen.findByText("Identity Service API");

        fireEvent.click(screen.getByRole("button", {name: "Backend"}));

        await waitFor(() => {
            expect(screen.getByText("Identity Service API")).toBeInTheDocument();
            expect(screen.queryByText("Portfolio & Online CV")).not.toBeInTheDocument();
        });
    });

    test("includes UI Headless Runtime when filtering production data by frontend category", async () => {
        const identityServiceProject = githubProjects.find((project) => project.id === "identity-service");
        const uiHeadlessRuntimeProject = githubProjects.find((project) => project.id === UI_HEADLESS_RUNTIME_PROJECT_ID);

        vi.spyOn(service, "getGithubProjects")
            .mockResolvedValueOnce([identityServiceProject, uiHeadlessRuntimeProject]);

        renderGithubProjects();

        await screen.findByText("Identity Service API");

        fireEvent.click(screen.getByRole("button", {name: "Frontend"}));

        await waitFor(() => {
            expect(screen.getByText("UI Headless Runtime")).toBeInTheDocument();
            expect(screen.queryByText("Identity Service API")).not.toBeInTheDocument();
        });
    });

    test("paginates long repository lists and announces the visible range", async () => {
        const longList = [
            ...mockGithubProjects,
            {
                ...mockGithubProjects[1],
                id: "frontend-playground",
                name: "Frontend Playground"
            },
            {
                ...mockGithubProjects[1],
                id: "design-system-lab",
                name: "Design System Lab"
            }
        ];
        vi.spyOn(service, "getGithubProjects").mockResolvedValueOnce(longList);

        renderGithubProjects();

        await screen.findByText("Identity Service API");

        expect(screen.getByText("1–3 of 5 repositories")).toBeInTheDocument();
        expect(screen.getByText("Portfolio & Online CV")).toBeInTheDocument();
        expect(screen.queryByText("Frontend Playground")).not.toBeInTheDocument();
        expect(screen.queryByText("Design System Lab")).not.toBeInTheDocument();

        fireEvent.click(screen.getAllByRole("button", {name: /next/i})[0]);

        await waitFor(() => {
            expect(screen.getByText("4–5 of 5 repositories")).toBeInTheDocument();
            expect(screen.getByText("Frontend Playground")).toBeInTheDocument();
            expect(screen.getByText("Design System Lab")).toBeInTheDocument();
            expect(screen.queryByText("Identity Service API")).not.toBeInTheDocument();
        });
    });

    test("resets pagination when changing category", async () => {
        const longList = [
            ...mockGithubProjects,
            {
                ...mockGithubProjects[1],
                id: "frontend-playground",
                name: "Frontend Playground"
            },
            {
                ...mockGithubProjects[1],
                id: "design-system-lab",
                name: "Design System Lab"
            }
        ];
        vi.spyOn(service, "getGithubProjects").mockResolvedValueOnce(longList);

        renderGithubProjects();

        await screen.findByText("Identity Service API");
        fireEvent.click(screen.getAllByRole("button", {name: /next/i})[0]);

        await screen.findByText("Design System Lab");

        fireEvent.click(screen.getByRole("button", {name: "Backend"}));

        await waitFor(() => {
            expect(screen.getByText("1–1 of 1 repository")).toBeInTheDocument();
            expect(screen.getByText("Identity Service API")).toBeInTheDocument();
            expect(screen.queryByText("Design System Lab")).not.toBeInTheDocument();
        });
    });

    test("adds future dataset categories to filters with a readable fallback label", async () => {
        vi.spyOn(service, "getGithubProjects").mockResolvedValueOnce([
            ...mockGithubProjects,
            {
                ...mockGithubProjects[1],
                id: "developer-tooling",
                name: "Developer Tooling",
                category: "developer-tools"
            }
        ]);

        renderGithubProjects();

        await screen.findByText("Identity Service API");

        fireEvent.click(screen.getByRole("button", {name: "Developer Tools"}));

        expect(screen.getByText("Developer Tooling")).toBeInTheDocument();
        expect(screen.queryByText("Identity Service API")).not.toBeInTheDocument();
    });

    test("toggles the technology disclosure", async () => {
        vi.spyOn(service, "getGithubProjects").mockResolvedValueOnce(mockGithubProjects);

        renderGithubProjects();

        await screen.findByText("Identity Service API");
        expect(screen.queryByText("Java 21")).not.toBeInTheDocument();

        fireEvent.click(screen.getAllByRole("button", {name: /show technologies/i})[0]);

        expect(await screen.findByText("Java 21")).toBeInTheDocument();
    });

    test("shows retryable error state", async () => {
        const spy = vi.spyOn(service, "getGithubProjects")
            .mockRejectedValueOnce(new Error("boom"))
            .mockResolvedValueOnce(mockGithubProjects);

        renderGithubProjects();

        expect(await screen.findByText("Generic error")).toBeInTheDocument();

        fireEvent.click(screen.getByText("retry"));

        expect(await screen.findByText("Identity Service API")).toBeInTheDocument();
        expect(spy).toHaveBeenCalledTimes(2);
    });

    test("renders a clear empty state", async () => {
        vi.spyOn(service, "getGithubProjects").mockResolvedValueOnce([]);

        renderGithubProjects();

        expect(await screen.findByText("No GitHub projects are available.")).toBeInTheDocument();
        expect(screen.queryByRole("navigation", {name: /pagination/i})).not.toBeInTheDocument();
    });

    test("renders repository links with a Simple Icons SVG adapter", async () => {
        vi.spyOn(service, "getGithubProjects").mockResolvedValueOnce(mockGithubProjects);

        renderGithubProjects();

        const repository = await screen.findByRole("link", {
            name: "Repository: Identity Service API"
        });

        const icon = repository.querySelector("svg");
        const path = repository.querySelector("path");

        expect(icon).toBeInTheDocument();
        expect(icon).toHaveAttribute("viewBox", "0 0 24 24");
        expect(icon).toHaveAttribute("fill", "currentColor");
        expect(path).toBeInTheDocument();
        expect(path).toHaveAttribute("d", expect.stringContaining("M12"));
    });
});
