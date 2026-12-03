export const MAIN_HUD_TEMPLATE: string = `style Card {
  padding: [4, 8],
  anchor: TopLeft
}

document "Main HUD" version "1.0.0"

Panel(use: Card, gap: 4) {
  Text("HP: \${player.hp}", color: "#FF5555", fontSize: 12)
  Row(gap: 2) {
    Button("Buy", onClick: buyItem)
    Button("Sell", onClick: sellItem)
  }
  if (player.hp > 0) {
    Text("Alive", color: "#55FF55")
  } else {
    Text("Defeat", color: "#FF5555")
  }
}
`;
