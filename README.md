# Pocket Tanks - 2D Artillery Game

A fun, browser-based 2D turn-based artillery game inspired by Pocket Tanks. Battle against an AI opponent with destructible terrain, multiple weapon types, and realistic physics!

## Features

- **Turn-Based Gameplay**: Strategic combat between two players (Player vs AI)
- **Destructible Terrain**: Landscape deforms with each explosion
- **Multiple Weapon Types**:
  - **Missile**: Standard projectile with moderate damage (25 HP, 40 radius)
  - **Bounce Shot**: Bounces up to 3 times with lower damage (15 HP, 25 radius)
  - **Nuke**: Massive explosion with high damage (50 HP, 80 radius)
- **Physics Engine**: 
  - Realistic gravity affecting all projectiles
  - Dynamic wind system that affects shot trajectory
  - Bouncing mechanics for bounce shots
- **Health System**: 100 HP per tank with visual health bars
- **Explosion Effects**: Beautiful particle effects and terrain deformation
- **AI Opponent**: Smart AI that calculates angles and power to target the player
- **Smooth Animations**: Fluid projectile motion and explosion effects
- **Responsive UI**: 
  - Angle control (0-180 degrees)
  - Power control (10-100%)
  - Weapon selection
  - Real-time health display
  - Wind indicator
  - Current player turn indicator

## How to Play

1. **Open the Game**: Simply open `index.html` in a web browser
2. **Adjust Your Shot**:
   - Use the angle slider to set your firing angle (0-180°)
   - Use the power slider to set shot power (10-100%)
   - Select your weapon type (Missile, Bounce Shot, or Nuke)
3. **Fire**: Click the "FIRE!" button to launch your projectile
4. **Strategy**: Consider wind direction and strength when aiming
5. **Win Condition**: Reduce opponent's health to 0 to win

## Controls

- **Angle Slider**: Adjust the angle of your tank's barrel
- **Power Slider**: Set the power/velocity of your shot
- **Weapon Select**: Choose between Missile, Bounce Shot, or Nuke
- **FIRE! Button**: Launch your projectile
- **Play Again Button**: Restart the game after game over

## Technical Details

- **Pure JavaScript**: No dependencies required
- **HTML5 Canvas**: For rendering game graphics
- **CSS3**: For UI styling and animations
- **Physics**: Custom physics engine with gravity and wind
- **Game Loop**: RequestAnimationFrame for smooth 60 FPS gameplay

## Game Mechanics

### Physics
- Gravity: 0.3 units per frame
- Wind: Random value between -3 and 3, changes each turn
- Bounce friction: 0.6 vertical, 0.8 horizontal

### Terrain
- Procedurally generated using sine waves
- Destructible - deforms on explosion impact
- Tanks automatically reposition after terrain changes

### AI Behavior
- Calculates angle based on player position
- Adjusts power based on distance
- Adds randomness for challenge (not perfect accuracy)
- Weapon selection: 60% missile, 25% bounce, 15% nuke

## Installation

No installation required! Just clone the repository and open `index.html` in your browser:

```bash
git clone https://github.com/ashokdevatwal/pocket-tanks.git
cd pocket-tanks
# Open index.html in your browser
```

## Browser Compatibility

Works in all modern browsers that support:
- HTML5 Canvas
- ES6 JavaScript
- CSS3

Tested on: Chrome, Firefox, Safari, Edge

## Future Enhancements

Possible improvements:
- More weapon types (cluster bombs, lasers, etc.)
- Multiplayer support (local or online)
- Terrain types (snow, desert, moon)
- Power-ups and special abilities
- Sound effects and music
- Mobile touch controls
- Tournament mode

## License

MIT License - Feel free to use and modify!

## Credits

Created as a demonstration of HTML5 Canvas game development.