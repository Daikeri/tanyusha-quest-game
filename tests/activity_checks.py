from playwright.sync_api import expect


def restore_mission(page, reload=False):
    game = page.locator('.mission-editor')
    game.locator('[data-channel="1"]').click()
    game.locator('[data-channel="3"]').click()
    expect(game.locator('output')).to_contain_text('0/6')
    for channel in range(1, 7):
        game.locator(f'[data-channel="{channel}"]').click()
    expect(game.locator('legend').first).to_have_text('Модуль 2/3')
    if reload:
        game.locator('[data-arrow="0"]').click()
        page.reload()
        expect(game.locator('output')).to_contain_text('1/4')
    for index, turns in enumerate([0 if reload else 1, 1, 3, 2]):
        for _ in range(turns):
            game.locator(f'[data-arrow="{index}"]').click()
    expect(game.locator('legend').first).to_have_text('Модуль 3/3')
    for index, choice in enumerate([2, 1, 0]):
        game.locator(f'[data-role="{index}"][value="{choice}"]').check()
    game.locator('.mission-check').click()
    expect(game.locator('.video-feedback')).to_contain_text('Попробуй ещё раз')
    for index in [0, 2]:
        game.locator(f'[data-role="{index}"][value="{index}"]').check()
    game.locator('.mission-check').click()


def collect_crystals(page):
    page.locator('.crystal-editor canvas').focus()

    def right(ms):
        page.keyboard.down('ArrowRight')
        page.wait_for_timeout(ms)
        page.keyboard.up('ArrowRight')

    right(355)
    for ms in [325, 785, 690]:
        page.keyboard.press('Space')
        right(ms)
        page.wait_for_timeout(370)
    right(400)


def place_city_object(page, object_id, lot):
    page.locator(f'[data-place="{object_id}"]').click()
    page.locator(f'[data-lot="{lot}"]').click()
