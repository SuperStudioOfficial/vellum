export const MAIN_HUD_TEMPLATE = `style Card {
  padding: [4, 8],
  anchor: TopLeft
}

document "Main HUD" version "1.0.0"

Panel(use: Card, gap: 4) {
  Text("HP: \${player.hp}", color: "#FF5555", fontSize: 12)
  Row(gap: 2) {
    Button("Beli", onClick: buyItem)
    Button("Jual", onClick: sellItem)
  }
  if (player.hp > 0) {
    Text("Hidup", color: "#55FF55")
  } else {
    Text("Kalah", color: "#FF5555")
  }
}
`;
