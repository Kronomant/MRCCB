use super::*;
use crate::database::{prontuario::*, reunion::*, run_migrations, unity::*};

fn database() -> Connection {
    let conn = Connection::open_in_memory().unwrap();
    run_migrations(&conn).unwrap();
    for id in 1..=63 {
        conn.execute(
            "INSERT INTO unities (id, name) VALUES (?1, ?2)",
            rusqlite::params![id, format!("Unidade {:03}", id)],
        )
        .unwrap();
        conn.execute(
            "INSERT INTO prontuarios (id, number, unityId) VALUES (?1, ?2, 1)",
            rusqlite::params![id, 1000 + id],
        )
        .unwrap();
        conn.execute("INSERT INTO reunions (id, name, date, status, basketValue) VALUES (?1, ?2, '2026-11-12', ?3, 200)",
            rusqlite::params![id, format!("Reunião {:03}", id), if id % 2 == 0 { "finished" } else { "new" }]).unwrap();
    }
    conn
}

fn request(page: i64, size: i64, search: &str) -> PageRequest {
    PageRequest {
        page,
        page_size: size,
        search: search.into(),
    }
}

#[test]
fn pages_are_bounded_ordered_and_full_apis_remain_complete() {
    let conn = database();
    for size in [10, 25, 50] {
        let mut ids = Vec::new();
        for page in 1..=(63 + size - 1) / size {
            let units = get_unities_page(&conn, request(page, size, "")).unwrap();
            let files = get_prontuarios_page(&conn, request(page, size, ""), None).unwrap();
            let meetings = get_reunions_page(&conn, request(page, size, ""), None).unwrap();
            assert_eq!((units.total, files.total, meetings.total), (63, 63, 63));
            assert_eq!(units.page, page);
            assert_eq!(units.page_size, size);
            assert!(units.items.len() <= size as usize);
            let page_ids: Vec<_> = units.items.iter().map(|item| item.id.unwrap()).collect();
            assert_eq!(
                page_ids,
                files
                    .items
                    .iter()
                    .map(|item| item.id.unwrap())
                    .collect::<Vec<_>>()
            );
            // All meeting dates tie: IDs must still give consistent page boundaries.
            assert_eq!(
                page_ids,
                meetings
                    .items
                    .iter()
                    .map(|item| item.id.unwrap())
                    .collect::<Vec<_>>()
            );
            ids.extend(page_ids);
        }
        assert_eq!(ids, (1..=63).collect::<Vec<_>>());
    }
    assert_eq!(get_all_unities(&conn).unwrap().len(), 63);
    assert_eq!(get_all_prontuarios(&conn).unwrap().len(), 63);
    assert_eq!(get_all_reunions(&conn, None).unwrap().len(), 63);
}

#[test]
fn search_finds_later_items_and_preserves_unicode_and_literal_characters() {
    let conn = database();
    conn.execute("UPDATE unities SET name = 'ÁREA _100%' WHERE id = 63", [])
        .unwrap();
    for search in ["área", "_100%"] {
        let result = get_unities_page(&conn, request(1, 25, search)).unwrap();
        assert_eq!(result.total, 1);
        assert_eq!(result.items[0].id, Some(63));
    }
    let meetings = get_reunions_page(&conn, request(1, 25, "REUNIÃO 063"), None).unwrap();
    assert_eq!(meetings.total, 1);
    assert_eq!(meetings.items[0].id, Some(63));
    conn.execute("UPDATE prontuarios SET number = 9000 WHERE id = 63", [])
        .unwrap();
    for search in ["63", "9000"] {
        let files = get_prontuarios_page(&conn, request(1, 25, search), None).unwrap();
        assert_eq!(files.total, 1);
        assert_eq!(files.items[0].id, Some(63));
    }
}

#[test]
fn pending_search_uses_the_same_delivery_rules_as_full_list() {
    let conn = database();
    conn.execute_batch(
        "INSERT INTO prontuario_delivery_status (prontuarioId, reunionId, status)
        VALUES (63, 1, 'pendente'), (62, 1, 'entregue'), (61, 1, 'pendente');
        INSERT INTO atendimentos (prontuarioId, reunionId, date, devolvido)
        VALUES (62, 1, '2026-11-12', 0), (61, 1, '2026-11-12', 1);",
    )
    .unwrap();
    let pending = get_prontuarios_page(&conn, request(1, 10, " PEND "), None).unwrap();
    assert_eq!(pending.total, 1);
    assert_eq!(pending.items[0].id, Some(63));
    assert_eq!(pending.items[0].has_pending_delivery, Some(true));
    let current = get_prontuarios_page(&conn, request(1, 25, "em dia"), None).unwrap();
    assert_eq!(current.total, 62);
    assert_eq!(current.items.len(), 25);
    assert!(current
        .items
        .iter()
        .all(|p| p.has_pending_delivery == Some(false)));
}

#[test]
fn prontuario_filters_apply_before_pagination_and_combine_with_search() {
    let conn = database();
    conn.execute_batch(
        "UPDATE prontuarios SET status = CASE WHEN id % 2 = 0 THEN 'inactive' ELSE 'active' END;
         INSERT INTO prontuario_delivery_status (prontuarioId, reunionId, status)
         SELECT id, 1, 'pendente' FROM prontuarios WHERE id > 30;",
    )
    .unwrap();
    let filters = |status: Option<&str>, pending| {
        Some(ProntuarioFilters {
            status: status.map(String::from),
            has_pending_delivery: pending,
        })
    };
    for status in [None, Some("active"), Some("inactive")] {
        for pending in [None, Some(true), Some(false)] {
            let expected: Vec<_> = get_all_prontuarios(&conn)
                .unwrap()
                .into_iter()
                .filter(|p| status.is_none_or(|s| p.status == s))
                .filter(|p| pending.is_none_or(|value| p.has_pending_delivery == Some(value)))
                .map(|p| p.id)
                .collect();
            let mut ids = Vec::new();
            for page in 1..=(expected.len() as i64 + 9) / 10 {
                let result = get_prontuarios_page(
                    &conn,
                    request(page, 10, ""),
                    filters(status, pending),
                )
                .unwrap();
                assert_eq!(result.total, expected.len() as i64);
                assert_eq!(result.page, page);
                assert!(result.items.len() <= 10);
                ids.extend(result.items.iter().map(|p| p.id));
            }
            assert_eq!(ids, expected);
        }
    }
    let found = get_prontuarios_page(
        &conn,
        request(99, 10, "106"),
        filters(Some("active"), Some(true)),
    )
    .unwrap();
    assert_eq!((found.total, found.page), (2, 1));
    assert_eq!(
        found.items.iter().map(|p| p.id).collect::<Vec<_>>(),
        vec![Some(61), Some(63)]
    );
    let empty = get_prontuarios_page(
        &conn,
        request(2, 10, "em dia"),
        filters(Some("active"), Some(true)),
    )
    .unwrap();
    assert_eq!((empty.total, empty.page, empty.items.len()), (0, 1, 0));
}

#[test]
fn combined_meeting_filters_apply_before_count_and_limit_with_correct_totals() {
    let conn = database();
    conn.execute_batch("INSERT INTO atendimentos (prontuarioId, reunionId, date, value, cardValue, foodBasketQuantity, devolvido)
        VALUES (1, 62, '2026-11-12', 80, 20, 2, 1);").unwrap();
    let filters = || {
        Some(ReunionFilters {
            start_date: Some("2026-11-01".into()),
            end_date: Some("2026-11-30".into()),
            status: Some("finished".into()),
        })
    };
    let result = get_reunions_page(&conn, request(2, 25, "reunião"), filters()).unwrap();
    assert_eq!(result.total, 31);
    assert_eq!(result.items.len(), 6);
    let last = result.items.last().unwrap();
    assert_eq!(last.id, Some(62));
    assert_eq!(last.total_atendimento_value, Some(100.0));
    assert_eq!(last.food_basket_quantity, Some(2));
    assert_eq!(last.total_basket_value, Some(400.0));
    assert_eq!(last.delivered_quantity, Some(1));
    assert_eq!(
        get_reunions_page(&conn, request(1, 25, "063"), filters())
            .unwrap()
            .total,
        0
    );
    let excluded = Some(ReunionFilters {
        start_date: Some("2026-12-01".into()),
        end_date: None,
        status: None,
    });
    assert_eq!(
        get_reunions_page(&conn, request(1, 25, ""), excluded)
            .unwrap()
            .total,
        0
    );
}

#[test]
fn empty_search_results_and_deleted_last_page_resolve_to_valid_pages() {
    let conn = database();
    let empty = get_unities_page(&conn, request(99, 25, "inexistente")).unwrap();
    assert_eq!((empty.total, empty.page, empty.items.len()), (0, 1, 0));
    conn.execute("DELETE FROM unities WHERE id > 50", [])
        .unwrap();
    let units = get_unities_page(&conn, request(i64::MAX, 25, "")).unwrap();
    assert_eq!((units.total, units.page, units.items.len()), (50, 2, 25));
    let files = get_prontuarios_page(&conn, request(99, 25, ""), None).unwrap();
    let meetings = get_reunions_page(&conn, request(99, 25, ""), None).unwrap();
    assert_eq!((files.page, meetings.page), (3, 3));
}

#[test]
fn invalid_pagination_is_rejected() {
    let conn = database();
    for (page, size) in [(0, 25), (-1, 25), (1, 0), (1, 1000)] {
        assert!(get_unities_page(&conn, request(page, size, "")).is_err());
        assert!(get_prontuarios_page(&conn, request(page, size, ""), None).is_err());
        assert!(get_reunions_page(&conn, request(page, size, ""), None).is_err());
    }
}
