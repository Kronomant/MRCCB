use rusqlite::{Connection, Result, params};
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Atendimento {
    pub id: Option<i64>,
    #[serde(rename = "prontuarioId")]
    pub prontuario_id: i64,
    #[serde(rename = "prontuarioNumber")]
    pub prontuario_number: i64,
    #[serde(rename = "reunionId")]
    pub reunion_id: i64,
    pub date: String,
    #[serde(rename = "aprovedValue")]
    pub aproved_value: bool,
    pub value: f64,
    #[serde(rename = "cardValue", default)]
    pub card_value: f64,
    #[serde(rename = "clothesValue", default)]
    pub clothes_value: f64,
    #[serde(rename = "foodBasketQuantity")]
    pub food_basket_quantity: i64,
    #[serde(rename = "onlyClothes")]
    pub only_clothes: bool,
    pub emergency: bool,
    pub representacao: bool,
    pub devolvido: bool,
    pub repeat: bool,
    pub ministerio: bool,
    pub roupas: bool,
    #[serde(rename = "createdAt", skip_serializing_if = "Option::is_none")]
    pub created_at: Option<String>,
    #[serde(rename = "updatedAt", skip_serializing_if = "Option::is_none")]
    pub updated_at: Option<String>,
}

fn map_row(row: &rusqlite::Row) -> rusqlite::Result<Atendimento> {
    Ok(Atendimento {
        id: row.get(0)?,
        prontuario_id: row.get(1)?,
        reunion_id: row.get(2)?,
        date: row.get(3)?,
        aproved_value: { let v: i64 = row.get(4)?; v != 0 },
        value: row.get(5)?,
        food_basket_quantity: row.get(6)?,
        only_clothes: { let v: i64 = row.get(7)?; v != 0 },
        emergency: { let v: i64 = row.get(8)?; v != 0 },
        representacao: { let v: i64 = row.get(9)?; v != 0 },
        devolvido: { let v: i64 = row.get(10)?; v != 0 },
        repeat: { let v: i64 = row.get(11)?; v != 0 },
        ministerio: { let v: i64 = row.get(12)?; v != 0 },
        roupas: { let v: i64 = row.get(13)?; v != 0 },
        created_at: row.get(14)?,
        updated_at: row.get(15)?,
        prontuario_number: row.get(16).unwrap_or(0),
        clothes_value: row.get(17)?,
        card_value: row.get(18)?,
    })
}

pub fn create_atendimento(conn: &Connection, data: Atendimento) -> Result<Atendimento> {
    validate_clothes_value(data.clothes_value)?;
    validate_payment_values(conn, &data)?;
    conn.execute(
        "INSERT INTO atendimentos
            (prontuarioId, reunionId, date, aprovedValue, value, foodBasketQuantity,
             onlyClothes, emergency, representacao, devolvido, repeat, ministerio,
             roupas, createdAt, updatedAt, prontuarioNumber, clothesValue, cardValue)
         VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12,?13,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP,?14,?15,?16)",
        params![
            data.prontuario_id, data.reunion_id, data.date,
            if data.aproved_value { 1 } else { 0 },
            data.value, data.food_basket_quantity,
            if data.only_clothes { 1 } else { 0 },
            if data.emergency { 1 } else { 0 },
            if data.representacao { 1 } else { 0 },
            if data.devolvido { 1 } else { 0 },
            if data.repeat { 1 } else { 0 },
            if data.ministerio { 1 } else { 0 },
            if data.roupas { 1 } else { 0 },
            data.prontuario_number,
            data.clothes_value,
            data.card_value,
        ],
    )?;
    let id = conn.last_insert_rowid();
    get_atendimento_by_id(conn, id).map(|r| r.unwrap())
}

pub fn get_all_atendimentos(conn: &Connection) -> Result<Vec<Atendimento>> {
    let mut stmt = conn.prepare(
        "SELECT id,prontuarioId,reunionId,date,aprovedValue,value,foodBasketQuantity,
                onlyClothes,emergency,representacao,devolvido,repeat,ministerio,roupas,
                createdAt,updatedAt,prontuarioNumber,clothesValue,cardValue
         FROM atendimentos ORDER BY date DESC"
    )?;
    let rows = stmt.query_map([], map_row)?;
    rows.collect()
}

pub fn get_atendimentos_by_reunion(conn: &Connection, reunion_id: i64) -> Result<Vec<Atendimento>> {
    let mut stmt = conn.prepare(
        "SELECT id,prontuarioId,reunionId,date,aprovedValue,value,foodBasketQuantity,
                onlyClothes,emergency,representacao,devolvido,repeat,ministerio,roupas,
                createdAt,updatedAt,prontuarioNumber,clothesValue,cardValue
         FROM atendimentos WHERE reunionId=?1 ORDER BY date DESC"
    )?;
    let rows = stmt.query_map(params![reunion_id], map_row)?;
    rows.collect()
}

pub fn get_atendimentos_by_prontuario(conn: &Connection, prontuario_id: i64) -> Result<Vec<Atendimento>> {
    let mut stmt = conn.prepare(
        "SELECT id,prontuarioId,reunionId,date,aprovedValue,value,foodBasketQuantity,
                onlyClothes,emergency,representacao,devolvido,repeat,ministerio,roupas,
                createdAt,updatedAt,prontuarioNumber,clothesValue,cardValue
         FROM atendimentos WHERE prontuarioId=?1 ORDER BY date DESC"
    )?;
    let rows = stmt.query_map(params![prontuario_id], map_row)?;
    rows.collect()
}

pub fn get_atendimento_by_id(conn: &Connection, id: i64) -> Result<Option<Atendimento>> {
    let mut stmt = conn.prepare(
        "SELECT id,prontuarioId,reunionId,date,aprovedValue,value,foodBasketQuantity,
                onlyClothes,emergency,representacao,devolvido,repeat,ministerio,roupas,
                createdAt,updatedAt,prontuarioNumber,clothesValue,cardValue
         FROM atendimentos WHERE id=?1"
    )?;
    let mut rows = stmt.query_map(params![id], map_row)?;
    Ok(rows.next().transpose()?)
}

pub fn update_atendimento(conn: &Connection, data: Atendimento) -> Result<Atendimento> {
    validate_clothes_value(data.clothes_value)?;
    validate_payment_values(conn, &data)?;
    let id = data.id.ok_or(rusqlite::Error::InvalidQuery)?;
    conn.execute(
        "UPDATE atendimentos SET
            prontuarioId=?1, reunionId=?2, date=?3, aprovedValue=?4, value=?5,
            foodBasketQuantity=?6, onlyClothes=?7, emergency=?8, representacao=?9,
            devolvido=?10, repeat=?11, ministerio=?12, roupas=?13, prontuarioNumber=?14,
            clothesValue=?16, cardValue=?17, updatedAt=CURRENT_TIMESTAMP
         WHERE id=?15",
        params![
            data.prontuario_id, data.reunion_id, data.date,
            if data.aproved_value { 1 } else { 0 },
            data.value, data.food_basket_quantity,
            if data.only_clothes { 1 } else { 0 },
            if data.emergency { 1 } else { 0 },
            if data.representacao { 1 } else { 0 },
            if data.devolvido { 1 } else { 0 },
            if data.repeat { 1 } else { 0 },
            if data.ministerio { 1 } else { 0 },
            if data.roupas { 1 } else { 0 },
            data.prontuario_number,
            id,
            data.clothes_value,
            data.card_value,
        ],
    )?;
    get_atendimento_by_id(conn, id).map(|r| r.unwrap())
}

pub fn toggle_atendimento_delivery(conn: &Connection, id: i64, devolvido: bool) -> Result<()> {
    conn.execute(
        "UPDATE atendimentos SET devolvido=?1, updatedAt=CURRENT_TIMESTAMP WHERE id=?2",
        params![if devolvido { 1 } else { 0 }, id],
    )?;
    Ok(())
}

fn validate_clothes_value(value: f64) -> Result<()> {
    if !value.is_finite() || value < 0.0 {
        return Err(rusqlite::Error::InvalidParameterName(
            "Valor de roupas deve ser um número maior ou igual a zero".into(),
        ));
    }
    Ok(())
}

fn validate_payment_values(conn: &Connection, data: &Atendimento) -> Result<()> {
    if !data.value.is_finite() || data.value < 0.0
        || !data.card_value.is_finite() || data.card_value < 0.0 {
        return Err(rusqlite::Error::InvalidParameterName(
            "Valores em espécie e cartão devem ser números maiores ou iguais a zero".into(),
        ));
    }
    if data.card_value > 0.0 {
        let split: bool = conn.query_row(
            "SELECT splitPayments FROM reunions WHERE id=?1", [data.reunion_id], |row| row.get(0),
        )?;
        if !split {
            return Err(rusqlite::Error::InvalidParameterName(
                "Valor em cartão disponível apenas para novas reuniões".into(),
            ));
        }
    }
    Ok(())
}

pub fn delete_atendimento(conn: &Connection, id: i64) -> Result<()> {
    conn.execute("DELETE FROM atendimentos WHERE id=?1", params![id])?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::database::run_migrations;

    fn test_db() -> Connection {
        let conn = Connection::open_in_memory().unwrap();
        run_migrations(&conn).unwrap();
        conn.execute_batch("INSERT INTO unities (id, name) VALUES (1, 'Unidade teste');
            INSERT INTO prontuarios (id, number, unityId) VALUES (1, 100, 1);
            INSERT INTO reunions (id, name, status) VALUES (1, 'Reunião teste', 'finished');").unwrap();
        conn
    }

    fn legacy_payload() -> Atendimento {
        serde_json::from_value(serde_json::json!({
            "prontuarioId": 1, "prontuarioNumber": 100, "reunionId": 1,
            "date": "2026-11-12", "aprovedValue": false, "value": 150.5,
            "foodBasketQuantity": 2, "onlyClothes": false, "emergency": false,
            "representacao": false, "devolvido": false, "repeat": false,
            "ministerio": false, "roupas": false
        })).unwrap()
    }

    #[test]
    fn payment_migration_preserves_legacy_values_and_meetings() {
        let conn = test_db();
        conn.execute_batch("ALTER TABLE atendimentos DROP COLUMN cardValue;
            ALTER TABLE reunions DROP COLUMN splitPayments;
            INSERT INTO atendimentos (prontuarioId, reunionId, date, value, prontuarioNumber)
            VALUES (1, 1, '2026-11-12', 150.5, 100);").unwrap();
        run_migrations(&conn).unwrap();
        run_migrations(&conn).unwrap();
        let record = get_all_atendimentos(&conn).unwrap().remove(0);
        assert_eq!(record.value, 150.5);
        assert_eq!(record.card_value, 0.0);
        assert_eq!(legacy_payload().card_value, 0.0);
        let reunion = crate::database::reunion::get_reunion_by_id(&conn, 1).unwrap().unwrap();
        assert!(!reunion.split_payments);
        assert_eq!(reunion.total_atendimento_value, Some(150.5));
    }

    #[test]
    fn new_meetings_split_payments_and_totals_include_both_methods() {
        use crate::database::reunion::*;
        let conn = test_db();
        let legacy = get_reunion_by_id(&conn, 1).unwrap().unwrap();
        let reunion = create_reunion(&conn, legacy).unwrap();
        assert!(reunion.split_payments);
        let mut data = legacy_payload();
        data.reunion_id = reunion.id.unwrap();
        data.card_value = 80.25;
        let mut saved = create_atendimento(&conn, data).unwrap();
        assert_eq!(saved.card_value, 80.25);
        saved.card_value = 92.75;
        update_atendimento(&conn, saved.clone()).unwrap();
        for record in [
            get_atendimento_by_id(&conn, saved.id.unwrap()).unwrap().unwrap(),
            get_atendimentos_by_reunion(&conn, reunion.id.unwrap()).unwrap().remove(0),
            get_atendimentos_by_prontuario(&conn, 1).unwrap().remove(0),
            get_all_atendimentos(&conn).unwrap().remove(0),
        ] {
            assert_eq!(record.value, 150.5);
            assert_eq!(record.card_value, 92.75);
        }
        let mut changed = get_reunion_by_id(&conn, reunion.id.unwrap()).unwrap().unwrap();
        assert_eq!(changed.total_atendimento_value, Some(243.25));
        // Regular edits and reopening must preserve the meeting's payment format.
        changed.split_payments = false;
        changed.status = Some("in_progress".into());
        assert!(update_reunion(&conn, changed).unwrap().split_payments);
        assert_eq!(get_all_reunions(&conn, None).unwrap().into_iter()
            .find(|r| r.id == reunion.id).unwrap().total_atendimento_value, Some(243.25));
        saved.card_value = 0.0;
        assert_eq!(update_atendimento(&conn, saved).unwrap().card_value, 0.0);
    }

    #[test]
    fn rejects_invalid_payment_values_and_cards_on_legacy_meetings() {
        let conn = test_db();
        let saved = create_atendimento(&conn, legacy_payload()).unwrap();
        let mut card_on_legacy = saved.clone();
        card_on_legacy.card_value = 1.0;
        assert!(create_atendimento(&conn, card_on_legacy.clone()).is_err());
        assert!(update_atendimento(&conn, card_on_legacy).is_err());
        conn.execute("UPDATE reunions SET splitPayments=1 WHERE id=1", []).unwrap();
        for value in [-0.01, f64::NAN, f64::INFINITY] {
            let mut invalid = saved.clone();
            invalid.card_value = value;
            assert!(create_atendimento(&conn, invalid.clone()).is_err());
            assert!(update_atendimento(&conn, invalid).is_err());
            let mut invalid = saved.clone();
            invalid.value = value;
            assert!(create_atendimento(&conn, invalid.clone()).is_err());
            assert!(update_atendimento(&conn, invalid).is_err());
        }
        assert_eq!(get_all_atendimentos(&conn).unwrap().len(), 1);
    }

    #[test]
    fn legacy_migration_defaults_to_zero_and_is_idempotent() {
        let conn = test_db();
        conn.execute_batch("ALTER TABLE atendimentos DROP COLUMN clothesValue;
            INSERT INTO atendimentos (prontuarioId, reunionId, date, value, prontuarioNumber)
            VALUES (1, 1, '2026-11-12', 150.5, 100);").unwrap();
        run_migrations(&conn).unwrap();
        run_migrations(&conn).unwrap();
        let record = get_all_atendimentos(&conn).unwrap().remove(0);
        assert_eq!(record.clothes_value, 0.0);
        assert_eq!(record.value, 150.5);
        assert_eq!(legacy_payload().clothes_value, 0.0);
    }

    #[test]
    fn clothes_round_trip_preserves_financial_value_and_flags() {
        let conn = test_db();
        let mut data = legacy_payload();
        data.clothes_value = 45.75;
        let mut saved = create_atendimento(&conn, data).unwrap();
        assert_eq!(saved.clothes_value, 45.75);
        saved.clothes_value = 87.19;
        update_atendimento(&conn, saved.clone()).unwrap();
        for record in [
            get_atendimento_by_id(&conn, saved.id.unwrap()).unwrap().unwrap(),
            get_atendimentos_by_reunion(&conn, 1).unwrap().remove(0),
            get_atendimentos_by_prontuario(&conn, 1).unwrap().remove(0),
            get_all_atendimentos(&conn).unwrap().remove(0),
        ] {
            assert_eq!(record.clothes_value, 87.19);
            assert_eq!(record.value, 150.5);
            assert_eq!(record.food_basket_quantity, 2);
            assert!(!record.roupas && !record.only_clothes);
        }
        conn.execute("UPDATE reunions SET status='in_progress' WHERE id=1", []).unwrap();
        assert_eq!(get_atendimento_by_id(&conn, saved.id.unwrap()).unwrap().unwrap().clothes_value, 87.19);
        conn.execute("UPDATE reunions SET status='finished' WHERE id=1", []).unwrap();
        assert_eq!(get_atendimento_by_id(&conn, saved.id.unwrap()).unwrap().unwrap().clothes_value, 87.19);
        saved.clothes_value = 0.0;
        assert_eq!(update_atendimento(&conn, saved).unwrap().clothes_value, 0.0);
        run_migrations(&conn).unwrap();
    }

    #[test]
    fn rejects_negative_and_non_finite_clothes_values() {
        let conn = test_db();
        let saved = create_atendimento(&conn, legacy_payload()).unwrap();
        for value in [-0.01, f64::NAN, f64::INFINITY] {
            let mut invalid = saved.clone();
            invalid.clothes_value = value;
            assert!(create_atendimento(&conn, invalid.clone()).is_err());
            assert!(update_atendimento(&conn, invalid).is_err());
        }
        assert_eq!(get_all_atendimentos(&conn).unwrap().len(), 1);
    }
}
