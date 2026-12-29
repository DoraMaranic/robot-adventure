from app.db.seed import LEVELS, PLANETS


def test_list_planets_in_order(client):
    response = client.get("/api/planets")
    assert response.status_code == 200
    planets = response.json()
    assert [p["slug"] for p in planets] == ["selo", "vulkan", "dzungla", "led", "dvorac"]
    assert [p["number"] for p in planets] == [1, 2, 3, 4, 5]
    counts = {p["slug"]: p["level_count"] for p in planets}
    assert counts["selo"] == len(LEVELS["selo"])
    assert counts["vulkan"] == 0


def test_planet_detail_lists_levels_in_order(client):
    response = client.get("/api/planets/selo")
    assert response.status_code == 200
    planet = response.json()
    assert planet["name"] == "Selo"
    assert [lvl["number"] for lvl in planet["levels"]] == [1, 2, 3, 4, 5]
    assert planet["levels"][0]["name"] == "Prvi koraci"


def test_planet_without_levels(client):
    response = client.get("/api/planets/vulkan")
    assert response.status_code == 200
    assert response.json()["levels"] == []


def test_unknown_planet(client):
    assert client.get("/api/planets/mars").status_code == 404
    assert client.get("/api/planets/mars/levels").status_code == 404
    assert client.get("/api/planets/mars/levels/1").status_code == 404


def test_planet_count_matches_seed(client):
    assert len(client.get("/api/planets").json()) == len(PLANETS)
