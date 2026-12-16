import React from 'react';
import {fireEvent, render, screen, waitFor, within} from '@testing-library/react';
import {LanguageSwitcher} from './LanguageSwitcher';
import {vi} from 'vitest';
import {useTranslation} from "react-i18next";

const mockI18n = {
    language: 'en',
    changeLanguage: vi.fn((lang) => {
        mockI18n.language = lang;
        return Promise.resolve();
    })
};

// Mock i18next completely (replaces I18nextProvider + i18n.changeLanguage)
vi.mock('react-i18next', () => ({
    useTranslation: () => ({
        t: (key) => {
            const translations = {
                'language_switcher.select_language': 'Select language',
                'language_switcher.options_label': 'Available languages',
                'language_switcher.current_language': 'Current language',
            };
            return translations[key] || key;
        },
        i18n: mockI18n
    }),
    initReactI18next: {type: '3rdParty', init: vi.fn()}
}));

describe('LanguageSwitcher', () => {

    beforeEach(() => {
        vi.clearAllMocks();
        // Reset current language
        vi.mocked(useTranslation().i18n).language = 'en';
    });

    const openLanguageGroup = () => {
        fireEvent.click(screen.getByRole('button', {name: /select language/i}));
        return screen.getByRole('group', {name: /available languages/i});
    };

    test('renders current language button without remote flag images', () => {
        render(<LanguageSwitcher/>);
        const button = screen.getByRole('button', {name: 'EN. Select language: English'});
        expect(button).toBeInTheDocument();
        expect(button).toHaveTextContent(/EN/i);
        expect(button.querySelector('img')).not.toBeInTheDocument();
        expect(button.querySelector('svg')).toBeInTheDocument();
    });

    test('aria-expanded toggles correctly on button click', () => {
        render(<LanguageSwitcher/>);
        const toggleBtn = screen.getByRole('button', {name: /select language/i});

        expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');
        expect(toggleBtn).not.toHaveAttribute('aria-haspopup');
        expect(toggleBtn).toHaveAttribute('aria-controls');

        fireEvent.click(toggleBtn);
        const languageGroup = screen.getByRole('group', {name: /available languages/i});
        expect(languageGroup).toHaveAttribute('id', toggleBtn.getAttribute('aria-controls'));
        expect(toggleBtn).toHaveAttribute('aria-expanded', 'true');

        fireEvent.click(toggleBtn);
        expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');
    });

    test('dropdown closes when clicking outside', async () => {
        render(
            <>
                <LanguageSwitcher/>
                <div data-testid="outside">Outside area</div>
            </>
        );

        openLanguageGroup();
        fireEvent.pointerDown(screen.getByTestId('outside'));

        expect(screen.queryByRole('group', {name: /available languages/i})).not.toBeInTheDocument();
    });

    test('dropdown shows local language codes and native labels without images', () => {
        render(<LanguageSwitcher/>);

        const languageGroup = openLanguageGroup();

        const enOption = within(languageGroup).getByRole('button', {name: /english/i});
        const itOption = within(languageGroup).getByRole('button', {name: /italiano/i});
        const frOption = within(languageGroup).getByRole('button', {name: /fran/i});
        const deOption = within(languageGroup).getByRole('button', {name: /deutsch/i});
        const esOption = within(languageGroup).getByRole('button', {name: /espa/i});

        expect(enOption).toBeInTheDocument();
        expect(itOption).toBeInTheDocument();
        expect(frOption).toBeInTheDocument();
        expect(deOption).toBeInTheDocument();
        expect(esOption).toBeInTheDocument();

        // Check labels explicitly
        expect(screen.getByText('English')).toHaveAttribute('lang', 'en');
        expect(screen.getByText('Italiano')).toHaveAttribute('lang', 'it');
        expect(screen.getByText('Français')).toHaveAttribute('lang', 'fr');
        expect(screen.getByText('Deutsch')).toHaveAttribute('lang', 'de');
        expect(screen.getByText('Español')).toHaveAttribute('lang', 'es');
        expect(languageGroup.querySelector('img')).not.toBeInTheDocument();
    });

    test('unsupported locale falls back to English display', () => {
        vi.mocked(useTranslation().i18n).language = 'pt-BR';

        render(<LanguageSwitcher/>);

        const button = screen.getByRole('button', {name: 'EN. Select language: English'});
        expect(button).toHaveTextContent(/EN/i);
    });

    test('changes language when selecting a different option', async () => {
        render(<LanguageSwitcher/>);

        const languageGroup = openLanguageGroup();
        const itOption = within(languageGroup).getByRole('button', {name: /italiano/i});
        itOption.focus();
        fireEvent.click(itOption);
        expect(screen.getByRole('button', {name: /select language/i})).toHaveFocus();

        await waitFor(() => {
            expect(mockI18n.changeLanguage).toHaveBeenCalledWith('it');
            expect(mockI18n.language).toBe('it');
        });

        // Check updated UI (if component uses i18n.language)
        const updatedBtn = screen.getByRole('button', {name: /select language/i});
        expect(updatedBtn).toHaveTextContent(/IT/i);
    });

    test('active language option is visually highlighted but still clickable', async () => {
        render(<LanguageSwitcher/>);

        const languageGroup = openLanguageGroup();
        const activeOption = await within(languageGroup).findByRole('button', {name: /english/i});

        expect(activeOption).not.toBeDisabled();
        expect(activeOption).toHaveAttribute('aria-pressed', 'true');
        expect(activeOption.className).toMatch(/bg-blue-100|dark:bg-blue-900/);
        expect(within(activeOption).getByText('Current language')).toHaveClass('sr-only');
    });

    test('inactive language options are clickable and not marked', () => {
        vi.mocked(useTranslation().i18n).language = 'it';
        render(<LanguageSwitcher/>);

        const languageGroup = openLanguageGroup();
        const enOption = within(languageGroup).getByRole('button', {name: /english/i});
        expect(enOption).not.toBeDisabled();
        expect(enOption).toHaveAttribute('aria-pressed', 'false');
    });

    test('closes dropdown when pressing Escape', async () => {
        render(<LanguageSwitcher/>);

        const toggleButton = screen.getByRole('button', {name: /select language/i});
        openLanguageGroup();
        const option = screen.getByRole('button', {name: /italiano/i});
        option.focus();
        fireEvent.keyDown(option, {key: 'Escape'});

        expect(screen.queryByRole('group', {name: /available languages/i})).not.toBeInTheDocument();
        expect(toggleButton).toHaveAttribute('aria-expanded', 'false');
        expect(toggleButton).toHaveFocus();
    });

    test('removes its pointer listener on close and when unmounted while open', () => {
        const addSpy = vi.spyOn(document, 'addEventListener');
        const removeSpy = vi.spyOn(document, 'removeEventListener');

        try {
            const {unmount} = render(<LanguageSwitcher/>);

            openLanguageGroup();
            const firstRegistration = addSpy.mock.calls.find(([type]) => type === 'pointerdown');
            expect(firstRegistration).toEqual(['pointerdown', expect.any(Function)]);
            fireEvent.click(screen.getByRole('button', {name: /select language/i}));
            expect(removeSpy).toHaveBeenCalledWith(...firstRegistration);

            openLanguageGroup();
            const registrations = addSpy.mock.calls.filter(([type]) => type === 'pointerdown');
            expect(registrations).toHaveLength(2);
            expect(removeSpy).not.toHaveBeenCalledWith(...registrations[1]);
            unmount();
            expect(removeSpy).toHaveBeenCalledWith(...registrations[1]);
        } finally {
            addSpy.mockRestore();
            removeSpy.mockRestore();
        }
    });
});
