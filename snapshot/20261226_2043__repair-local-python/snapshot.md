# Iteration Snapshot

Date: 2026-12-26
Time: 20:43
Title: repair-local-python

## Goal

Запуск браузерных тестов из копии на D без обращения к старому проекту.

## What Was Done

Пересозданы консольные программы из установленных пакетов, обновлены контрольные суммы RECORD. В путь импорта добавлен относительный каталог тестов. Проверены все четыре программы, зависимости pip и оба сценария в Edge. Прошли 17 проверок движка и отдельный сетевой прогон.

## What Did NOT Work

При одновременном запуске сетевой тест не увидел запись participant-late. На C также возникла ошибка записи журнала из-за нехватки места. При отдельном запуске с временными файлами на D проверка прошла. Причина первого сбоя не установлена.

## Files Changed

- Вне Git в .artifacts/qa/python изменены python313._pth, Scripts/{pip,pip3,pip3.13,playwright}.exe и RECORD пакетов pip и playwright. Основной тест обновил снимки в .artifacts.
- README.md, docs/architecture/current-state.md, snapshot/INDEX.md и этот журнал.

## Architecture Docs Updated

Обновлён docs/architecture/current-state.md. Архитектура игры не менялась.

## Notes

Ветка minor-edits сохранена. Эмулятор использовал тестовую базу demo-yamolod.

## Next Possible Steps

При следующем переносе перепроверить абсолютные пути в консольных программах.
