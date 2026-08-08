import splashImg from '../assets/images/xyporastk_splash.png';
import homeImg from '../assets/images/xyporastk_homepage.png';
import shootingImg from '../assets/images/Shooting page.png';
import leafImgPath from '../assets/images/leaf_creature_enemy_1785848098690.jpg';
import foxImgPath from '../assets/images/orange_fox_enemy_1785848127913.jpg';
import frogImgPath from '../assets/images/warrior_frog_enemy_1785848214735.jpg';
import pandaBombImgPath from '../assets/images/panda_bomb_powerup_1785857917025.jpg';
import beetleImgPath from '../assets/images/neon_green_beetle_ship_1785863166332.jpg';
import playerShip1 from '../assets/images/beetle_player_ship_1785861619870.jpg';
import playerShip2 from '../assets/images/colorful_robot_beetle_ship_1785863400567.jpg';
import playerShip3 from '../assets/images/cute_robot_beetle_ship_1785862972724.jpg';
import playerShip4 from '../assets/images/realistic_beetle_ship_1785861854865.jpg';
import playerShip5 from '../assets/images/robot_beetle_ship_1785862408744.jpg';
import playerShip6 from '../assets/images/vibrant_robot_beetle_1785862658408.jpg';
import playerShip7 from '../assets/images/yellow_black_beetle_1785863808049.jpg';

export const GAME_ASSETS = [
  { id: 'splash', src: splashImg },
  { id: 'homepage', src: homeImg },
  { id: 'shootingpage', src: shootingImg },
  { id: 'leaf', src: leafImgPath },
  { id: 'fox', src: foxImgPath },
  { id: 'frog', src: frogImgPath },
  { id: 'panda', src: pandaBombImgPath },
  { id: 'beetle', src: beetleImgPath },
  { id: 'player1', src: playerShip1 },
  { id: 'player2', src: playerShip2 },
  { id: 'player3', src: playerShip3 },
  { id: 'player4', src: playerShip4 },
  { id: 'player5', src: playerShip5 },
  { id: 'player6', src: playerShip6 },
  { id: 'player7', src: playerShip7 }
];

const imageCache: Map<string, HTMLImageElement> = new Map();

export function preloadAssets(
  onProgress?: (progress: number) => void
): Promise<boolean> {
  let loadedCount = 0;
  const total = GAME_ASSETS.length;

  return new Promise((resolve) => {
    let completed = false;

    // Safety timeout in case image loading hangs
    const timeout = setTimeout(() => {
      if (!completed) {
        completed = true;
        resolve(true); // proceed anyway to prevent black screen
      }
    }, 6000);

    GAME_ASSETS.forEach((asset) => {
      const img = new Image();
      img.src = asset.src;
      img.onload = () => {
        imageCache.set(asset.id, img);
        loadedCount++;
        if (onProgress) onProgress(loadedCount / total);

        if (loadedCount >= total && !completed) {
          completed = true;
          clearTimeout(timeout);
          resolve(true);
        }
      };
      img.onerror = () => {
        // Still count as resolved to prevent hanging
        loadedCount++;
        if (onProgress) onProgress(loadedCount / total);

        if (loadedCount >= total && !completed) {
          completed = true;
          clearTimeout(timeout);
          resolve(true);
        }
      };
    });
  });
}

export function getCachedImage(id: string): HTMLImageElement | undefined {
  return imageCache.get(id);
}
