"""Optional browser QA. Requires Python Playwright and installed Microsoft Edge.
Run a static server on port 8000, then: python tests/browser_check.py
Screenshots are saved to ignored .artifacts/. No production dependencies.
"""
from pathlib import Path
import json
from playwright.sync_api import expect, sync_playwright
from activity_checks import collect_crystals, place_city_object, restore_mission

BASE = 'http://127.0.0.1:8000'
ARTIFACTS = Path(__file__).resolve().parents[1] / '.artifacts'
ARTIFACTS.mkdir(exist_ok=True)

def visible(page, selector):
    return page.locator(selector).is_visible()

def advance_to(page, target, limit=180):
    for _ in range(limit):
        if visible(page, target):
            return
        if visible(page, '#dialogue'):
            page.locator('#next-dialogue').click(timeout=2500)
        elif visible(page, '#chat'):
            page.locator('#next-chat').click()
        page.wait_for_timeout(155)
    raise AssertionError(f'Did not reach {target}')


def check_finale(page, total):
    door = page.locator('#world')

    def door_label(count):
        status = ' Доступ открыт.' if count == total else ''
        return f'Секретная дверь. Активировано ключей {count} из {total}.{status}'

    advance_to(page, '#world[aria-label^="Секретная дверь."]')
    expect(door).to_have_attribute('aria-label', door_label(0))
    expect(page.locator('#chapter-index')).to_have_text('14')
    door.evaluate("""canvas => {
      const labels = [];
      window.testDoorLabels = labels;
      const observer = new MutationObserver(() => {
        const label = canvas.getAttribute('aria-label');
        if (label.startsWith('Секретная дверь.')) labels.push(label);
        else observer.disconnect();
      });
      observer.observe(canvas, {attributeFilter:['aria-label']});
    }""")
    page.evaluate('window.testClockSpeed = 1')
    advance_to(page, '#dialogue-text:text-is("Давайте проверим. Никита, вперёд!")')
    page.locator('#next-dialogue').click()
    page.wait_for_function('() => window.testDoorLabels.length > 0')
    page.locator('#pause').click()
    paused_label = door.get_attribute('aria-label')
    page.wait_for_timeout(470)
    expect(door).to_have_attribute('aria-label', paused_label)
    page.locator('#pause').click()
    expect(door).to_have_attribute('aria-label', door_label(total))
    page.wait_for_function("""() => {
      const pixels = document.querySelector('#world').getContext('2d').getImageData(409, 205, 1, 1).data;
      return pixels[0] === 216 && pixels[1] === 163 && pixels[2] === 117;
    }""")
    labels = page.evaluate('window.testDoorLabels')
    assert labels == [door_label(count) for count in range(1, total + 1)], labels
    page.screenshot(path=str(ARTIFACTS/f'14-secret-door-{total}.png'))

    page.evaluate('window.testClockSpeed = 60')
    advance_to(page, '#dialogue-text:text-is("Пожалуй, ты прав.")')
    page.evaluate('window.testClockSpeed = 1')
    page.locator('#next-dialogue').click()
    expect(page.locator('#story-notice')).to_have_text('У вас появился новый друг')
    expect(door).to_have_attribute('aria-label', 'Ямолод · пространство за секретной дверью')
    page.evaluate('window.testClockSpeed = 60')
    advance_to(page, '#participant-intro')
    expect(page.locator('#chapter-index')).to_have_text('15')
    expect(door).to_have_attribute('aria-label', 'Ямолод · пространство за секретной дверью')
    expect(page.locator('#intro-name')).to_have_text('Наиль Рафаилович Хайруллин')
    expect(page.locator('#intro-role')).to_have_text('Директор департамента молодёжной политики ЯНАО')
    page.wait_for_timeout(450)
    expect(page.locator('#participant-intro')).to_be_visible()
    if total == 5:
        page.screenshot(path=str(ARTIFACTS/'15-new-participant.png'))
    page.keyboard.press('Space')
    advance_to(page, '#ending')
    expect(page.locator('#ending-question')).to_have_text('Что делает человека хорошим наставником?')
    expect(page.locator('#pause')).to_be_hidden()
    for width, height in [(1280,720),(390,844),(844,390)] if total == 5 else [(1280,720)]:
        page.set_viewport_size({'width':width,'height':height})
        assert page.locator('#ending').evaluate('el => el.scrollHeight <= el.clientHeight + 1')
        if total == 5:
            page.screenshot(path=str(ARTIFACTS/f'15-ending-{width}.png'))
    page.set_viewport_size({'width':1280,'height':720})


with sync_playwright() as p:
    browser = p.chromium.launch(channel='msedge', headless=True)
    page = browser.new_page(viewport={'width':1280,'height':720}, device_scale_factor=1)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(BASE + '/tests/')
    page.wait_for_function("document.documentElement.dataset.testStatus")
    assert page.locator('html').get_attribute('data-test-status') == 'passed', page.locator('#results').inner_text()
    count = page.locator('html').get_attribute('data-test-count')
    print(f'Engine checks: {count} passed')
    page.goto(BASE)
    assert visible(page, '#host-login') and not visible(page, '#start-screen')
    page.locator('#rehearse').click()
    page.locator('#start').wait_for()
    page.keyboard.press('h')
    assert page.locator('#host-panel, #host-toggle').count() == 0
    assert not visible(page, '#room-info')
    page.wait_for_timeout(200)
    page.screenshot(path=str(ARTIFACTS/'00-start.png'))
    # Speed up only the test's clock; production has no skip/test controls.
    page.evaluate("""async () => {
      const {GameClock} = await import('/src/engine.js');
      const tick = GameClock.prototype.tick;
      window.testClockSpeed = 40;
      GameClock.prototype.tick = function(delta) { tick.call(this, delta * window.testClockSpeed); };
    }""")
    page.locator('#start').click()
    advance_to(page, '#dialogue')
    page.wait_for_timeout(200)
    page.screenshot(path=str(ARTIFACTS/'01-classroom.png'))
    # Pause preserves current dialogue and blocks advancement.
    page.locator('#pause').click()
    text = page.locator('#dialogue-text').inner_text()
    page.locator('#stage').focus()
    page.keyboard.press('Space')
    page.wait_for_timeout(150)
    assert page.locator('#dialogue-text').inner_text() == text
    page.locator('#pause').click()
    advance_to(page, '#poster')
    page.screenshot(path=str(ARTIFACTS/'02-invitation.png'))
    # Use normal speed for the vote; check paused timer, early finish, manual reveal.
    page.evaluate('window.testClockSpeed = 1')
    advance_to(page, '#vote')
    page.screenshot(path=str(ARTIFACTS/'02-vote.png'))
    page.locator('#pause').click()
    remaining = page.locator('#vote-seconds').inner_text()
    page.wait_for_timeout(1100)
    assert page.locator('#vote-seconds').inner_text() == remaining
    page.locator('#pause').click()
    page.locator('[data-choice="accept"]').click()
    page.locator('#vote-finish').click()
    page.wait_for_timeout(180)
    assert visible(page, '#vote') and not visible(page, '#dialogue')
    page.locator('#stage').focus()
    page.keyboard.press('Space')
    page.evaluate('window.testClockSpeed = 40')
    advance_to(page, '#quest-doors')
    assert page.locator('.quest-slot').count() == 6
    page.screenshot(path=str(ARTIFACTS/'05-doors.png'))
    advance_to(page, '#station-task')
    assert visible(page, '#rehearsal-task')
    page.locator('#station-task-next').click(timeout=8000)
    advance_to(page, '.snake-editor')
    assert page.locator('#key-count').inner_text() == '1'
    assert page.locator('.snake-controls').evaluate('el => el.getBoundingClientRect().bottom < el.closest(".station-task").getBoundingClientRect().bottom')
    page.screenshot(path=str(ARTIFACTS/'07-snake.png'))
    page.locator('#station-task-next').click(timeout=8000)
    advance_to(page, '.cipher-editor')
    assert page.locator('#key-count').inner_text() == '2'
    page.evaluate('window.testClockSpeed = 1')
    page.locator('.cipher-palette').get_by_role('button', name='большой', exact=True).click()
    for _ in range(3):
        page.locator('.cipher-check').click()
    assert 'Творчество' in page.locator('.cipher-hint').inner_text()
    page.locator('.cipher-selected').get_by_role('button', name='большой', exact=True).click()
    assert page.locator('.cipher-palette').get_by_role('button', name='большой', exact=True).is_visible()
    for sentence in ('творчество начинается с простой идеи', 'каждый может найти занятие по душе',
                     'вместе мы создаём больше чем поодиночке'):
        for word in sentence.split():
            page.locator('.cipher-palette').get_by_role('button', name=word, exact=True).click()
        page.locator('.cipher-check').click()
        assert not page.locator('.cipher-hint').is_visible()
    assert page.locator('.cipher-editor legend').inner_text() == 'Шифры разгаданы'
    page.evaluate('window.testClockSpeed = 40')
    page.locator('#station-task-next').click(timeout=8000)
    advance_to(page, '#vote')
    assert page.locator('#vote-question').inner_text() == 'Как поступить Никите?'
    assert page.locator('#key-count').inner_text() == '3'
    assert 'поговорить с ним' in page.locator('[data-choice="accept"]').inner_text()
    page.locator('[data-choice="accept"]').click()
    page.locator('#vote-next').click()
    advance_to(page, '.mission-editor')
    page.evaluate('window.testClockSpeed = 1')
    restore_mission(page)
    expect(page.locator('.mission-editor legend')).to_have_text('Система восстановлена')
    page.evaluate('window.testClockSpeed = 60')
    page.locator('#station-task-next').click(timeout=8000)
    advance_to(page, '.crystal-editor')
    assert page.locator('#key-count').inner_text() == '4'
    page.evaluate('window.testClockSpeed = 1')
    collect_crystals(page)
    expect(page.locator('.crystal-progress')).to_have_text('Кристаллы 5/5')
    page.screenshot(path=str(ARTIFACTS/'12-crystals.png'))
    page.evaluate('window.testClockSpeed = 60')
    expect(page.locator('#station-task-description')).to_contain_text('Выполнили 1 из 1')
    page.locator('#station-task-next').click()
    advance_to(page, '.city-editor')
    page.evaluate('window.testClockSpeed = 1')
    assert page.locator('#key-count').inner_text() == '4'
    for index in range(5):
        place_city_object(page, index, index)
    place_city_object(page, 4, 2)
    expect(page.locator('[data-lot="2"]')).to_have_attribute('aria-label', '3. Проектный центр')
    expect(page.locator('[data-lot="4"]')).to_have_attribute('aria-label', '5. Творческая студия')
    page.locator('.city-route-toggle').click()
    for index in [3, 1, 2]:
        page.locator(f'[data-lot="{index}"]').click()
    assert page.locator('.city-route-lines span').count() == 2
    page.evaluate('window.testClockSpeed = 60')
    expect(page.locator('.city-lot').first).to_be_disabled()
    expect(page.locator('.city-grid')).to_be_visible()
    page.locator('#station-task-next').click(timeout=8000)
    check_finale(page, 5)
    assert page.locator('#key-count').inner_text() == '5'
    print('Full route, all activities, collective success, route drawing and five keys: passed', flush=True)
    page.locator('#replay').click()
    page.locator('#quest-mode').select_option('3')
    page.locator('#start').click()
    advance_to(page, '#vote')
    # Let the timer expire without a selection.
    page.wait_for_timeout(1000)
    assert visible(page, '#vote')
    assert page.locator('#vote-seconds').inner_text() == '00'
    page.locator('[data-choice="decline"]').click()
    page.locator('#vote-next').click()
    advance_to(page, '#chat')
    page.wait_for_timeout(180)
    for _ in range(5):
        page.locator('#next-chat').click()
        page.wait_for_timeout(155)
    assert page.locator('.bubble').count() == 6
    page.screenshot(path=str(ARTIFACTS/'03-chat.png'))
    advance_to(page, '#quest-doors')
    assert page.locator('.quest-slot').count() == 4
    advance_to(page, '#station-task')
    page.locator('#station-task-next').click(timeout=8000)
    advance_to(page, '#vote')
    assert page.locator('#vote-question').inner_text() == 'Как поступить Никите?'
    page.locator('[data-choice="decline"]').click()
    page.locator('#vote-next').click()
    advance_to(page, '#dialogue')
    assert page.locator('#chapter-index').inner_text() == '10'
    page.wait_for_timeout(170)
    assert 'сам вернётся' in page.locator('#dialogue-text').inner_text()
    advance_to(page, '.mission-editor')
    page.locator('#station-task-next').click(timeout=8000)
    advance_to(page, '.crystal-editor')
    assert page.locator('#key-count').inner_text() == '2'
    expect(page.locator('#station-task-description')).to_contain_text('Порог 75% не достигнут')
    page.locator('#station-task-next').click()
    advance_to(page, '.city-editor')
    page.locator('#station-task-next').click(timeout=8000)
    check_finale(page, 3)
    assert page.locator('#key-count').inner_text() == '3'
    assert page.locator('#key-total').inner_text() == '/ 3'
    print('Short route, zero-selection wait, full chat, support branch B and convergence: passed', flush=True)
    # Replay returns from the ending to the start screen.
    page.locator('#replay').click()
    page.wait_for_timeout(400)
    assert visible(page, '#start-screen') and not visible(page, '#dialogue')
    # Wide-screen and portrait layout stay within the viewport.
    for width,height in [(1920,1080),(390,844)]:
        page.set_viewport_size({'width':width,'height':height})
        page.wait_for_timeout(100)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.screenshot(path=str(ARTIFACTS/f'layout-{width}.png'))
    page.locator('#sound').click()
    assert page.locator('#sound').get_attribute('aria-pressed') == 'true'
    page.locator('#start').click()
    advance_to(page, '#dialogue')
    page.wait_for_timeout(160)
    page.locator('#next-dialogue').click()
    page.wait_for_timeout(200)
    advance_to(page, '#dialogue')
    page.wait_for_timeout(200)
    assert page.locator('#dialogue-text').evaluate('(el) => el.scrollHeight <= el.clientHeight + 1')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.screenshot(path=str(ARTIFACTS/'mobile-dialogue.png'))
    page.set_viewport_size({'width':1280,'height':720})
    page.locator('#fullscreen').click()
    page.wait_for_timeout(150)
    assert page.evaluate('Boolean(document.fullscreenElement)')
    page.locator('#fullscreen').click()
    page.wait_for_timeout(100)
    assert not page.evaluate('Boolean(document.fullscreenElement)')
    assert not errors, json.dumps(errors, ensure_ascii=False)
    print('Replay, 1280/1920/390 layouts, mobile dialogue, fullscreen, mute, no JS errors: passed')
    browser.close()
