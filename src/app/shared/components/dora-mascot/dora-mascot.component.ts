import { Component, input } from '@angular/core';

@Component({
  selector: 'app-dora-mascot',
  standalone: true,
  template: `
    <div class="mascot-wrapper" [style.width.px]="size()" [style.height.px]="size()" title="Coucou !">
      <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" class="dora-svg">
        <!-- Tête bleue -->
        <circle cx="100" cy="100" r="85" fill="#0096D6" stroke="#222222" stroke-width="4"/>
        
        <!-- Visage blanc -->
        <ellipse cx="100" cy="112" rx="70" ry="65" fill="#FFFFFF" stroke="#222222" stroke-width="3.5"/>

        <!-- Yeux -->
        <g class="eyes">
          <ellipse cx="83" cy="62" rx="16" ry="21" fill="#FFFFFF" stroke="#222222" stroke-width="3"/>
          <ellipse cx="117" cy="62" rx="16" ry="21" fill="#FFFFFF" stroke="#222222" stroke-width="3"/>
          <!-- Pupilles -->
          <circle cx="88" cy="64" r="5" fill="#222222" class="pupil"/>
          <circle cx="112" cy="64" r="5" fill="#222222" class="pupil"/>
          <!-- Reflets mignons -->
          <circle cx="90" cy="61" r="2" fill="#FFFFFF"/>
          <circle cx="114" cy="61" r="2" fill="#FFFFFF"/>
        </g>

        <!-- Nez rouge -->
        <circle cx="100" cy="86" r="10" fill="#E60012" stroke="#222222" stroke-width="3" class="nose"/>
        <circle cx="97" cy="83" r="3" fill="#FFFFFF"/>

        <!-- Ligne sous le nez & Sourire -->
        <line x1="100" y1="96" x2="100" y2="128" stroke="#222222" stroke-width="3" stroke-linecap="round"/>
        <path d="M 55 118 Q 100 155 145 118" fill="none" stroke="#222222" stroke-width="3.5" stroke-linecap="round"/>

        <!-- Moustaches gauche -->
        <g class="whiskers-left">
          <line x1="35" y1="92" x2="72" y2="100" stroke="#222222" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="30" y1="108" x2="70" y2="108" stroke="#222222" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="35" y1="124" x2="72" y2="116" stroke="#222222" stroke-width="2.5" stroke-linecap="round"/>
        </g>

        <!-- Moustaches droite -->
        <g class="whiskers-right">
          <line x1="165" y1="92" x2="128" y2="100" stroke="#222222" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="170" y1="108" x2="130" y2="108" stroke="#222222" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="165" y1="124" x2="128" y2="116" stroke="#222222" stroke-width="2.5" stroke-linecap="round"/>
        </g>

        <!-- Collier rouge -->
        <rect x="46" y="166" width="108" height="12" rx="6" fill="#E60012" stroke="#222222" stroke-width="3"/>

        <!-- Grelot jaune -->
        <g class="bell">
          <circle cx="100" cy="176" r="14" fill="#FFD400" stroke="#222222" stroke-width="3"/>
          <line x1="88" y1="173" x2="112" y2="173" stroke="#222222" stroke-width="2.5"/>
          <circle cx="100" cy="180" r="3" fill="#222222"/>
          <line x1="100" y1="180" x2="100" y2="188" stroke="#222222" stroke-width="2.5" stroke-linecap="round"/>
        </g>
      </svg>
    </div>
  `,
  styles: [`
    .mascot-wrapper {
      display: inline-block;
      cursor: pointer;
      user-select: none;
    }

    .dora-svg {
      width: 100%;
      height: 100%;
      overflow: visible;
      animation: float 3.5s ease-in-out infinite;
    }

    @keyframes float {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-5px); }
    }

    .eyes {
      transform-origin: 100px 62px;
      animation: blink 4s infinite;
    }

    @keyframes blink {
      0%, 94%, 100% { transform: scaleY(1); }
      97% { transform: scaleY(0.1); }
    }

    .mascot-wrapper:hover .bell {
      transform-origin: 100px 168px;
      animation: ring 0.4s ease-in-out infinite;
    }

    .mascot-wrapper:hover .whiskers-left {
      transform-origin: 70px 108px;
      animation: wiggleLeft 0.3s ease-in-out infinite alternate;
    }

    .mascot-wrapper:hover .whiskers-right {
      transform-origin: 130px 108px;
      animation: wiggleRight 0.3s ease-in-out infinite alternate;
    }

    @keyframes ring {
      0%, 100% { transform: rotate(0deg); }
      25% { transform: rotate(-15deg); }
      75% { transform: rotate(15deg); }
    }

    @keyframes wiggleLeft {
      from { transform: rotate(-4deg); }
      to { transform: rotate(4deg); }
    }

    @keyframes wiggleRight {
      from { transform: rotate(4deg); }
      to { transform: rotate(-4deg); }
    }
  `]
})
export class DoraMascotComponent {
  readonly size = input(120);
}